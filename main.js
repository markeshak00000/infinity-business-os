'use strict';

const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs/promises');

const APP_FILE = 'infinity-business-os-data.json';
let mainWindow;

function dataPath() {
  return path.join(app.getPath('userData'), APP_FILE);
}

function emptyDatabase() {
  const now = new Date().toISOString();
  return {
    schemaVersion: 1,
    createdAt: now,
    updatedAt: now,
    settings: { currency: 'EGP', businessName: 'INFINITY BUSINESS OS' },
    leads: [], clients: [], services: [], projects: [], tasks: [], orders: [],
    transactions: [], opportunities: [],
    channels: [
      { id: 'channel-khamsat', name: 'خمسات', owner: 'ماما', url: 'https://khamsat.com', status: 'review', notes: 'الحساب باسم ماما. تتولى صاحبة الحساب الدخول والتواصل والتعاقد وفق شروط المنصة. لا تحفظ كلمة المرور هنا.' },
      { id: 'channel-most', name: 'مستقل', owner: 'ماما', url: 'https://mostaql.com', status: 'review', notes: 'الحساب باسم ماما. تتولى صاحبة الحساب الدخول والتواصل والتعاقد وفق شروط المنصة. لا تحفظ كلمة المرور هنا.' },
      { id: 'channel-worqlee', name: 'ورقلي', owner: 'ماما', url: 'https://worqlee.com', status: 'review', notes: 'الحساب باسم ماما. راجعوا شروط الاستخدام والأهلية قبل تنفيذ أي نشاط. لا تحفظ كلمة المرور هنا.' },
      { id: 'channel-khbra', name: 'خبرة', owner: 'ماما', url: 'https://khbra.com', status: 'review', notes: 'الحساب باسم ماما. راجعوا طبيعة المنصة وشروط الاستخدام والأهلية قبل بدء أي نشاط.' }
    ]
  };
}

function isValidDatabase(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const required = ['leads', 'clients', 'services', 'projects', 'tasks', 'orders', 'transactions', 'opportunities', 'channels'];
  if (!required.every((key) => Array.isArray(value[key]))) return false;
  if (value.schemaVersion !== 1) return false;
  return true;
}

async function readDatabase() {
  const target = dataPath();
  try {
    const raw = await fs.readFile(target, 'utf8');
    const parsed = JSON.parse(raw);
    if (isValidDatabase(parsed)) return parsed;
    const damagedCopy = `${target}.recovery-${Date.now()}.json`;
    await fs.copyFile(target, damagedCopy);
    console.error('Business data had an unsupported structure. A recovery copy was saved:', damagedCopy);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      try {
        const damagedCopy = `${target}.recovery-${Date.now()}.json`;
        await fs.copyFile(target, damagedCopy);
        console.error('Business data could not be read. A recovery copy was saved:', damagedCopy);
      } catch (copyError) {
        console.error('Could not preserve the unreadable business data:', copyError);
      }
    }
  }
  const fresh = emptyDatabase();
  await writeDatabase(fresh);
  return fresh;
}

async function writeDatabase(data) {
  if (!isValidDatabase(data)) throw new Error('صيغة البيانات غير صالحة.');
  const serialized = JSON.stringify(data, null, 2);
  if (Buffer.byteLength(serialized, 'utf8') > 30 * 1024 * 1024) {
    throw new Error('حجم البيانات أكبر من الحد المسموح به.');
  }
  const target = dataPath();
  await fs.mkdir(path.dirname(target), { recursive: true });
  const temp = `${target}.tmp`;
  await fs.writeFile(temp, serialized, 'utf8');
  await fs.rename(temp, target);
  return true;
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1480,
    height: 920,
    minWidth: 1024,
    minHeight: 700,
    backgroundColor: '#0b1220',
    title: 'INFINITY BUSINESS OS',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith('file://')) event.preventDefault();
  });
  mainWindow.on('closed', () => { mainWindow = null; });
}

ipcMain.handle('data:load', async () => readDatabase());
ipcMain.handle('data:save', async (_event, data) => writeDatabase(data));
ipcMain.handle('app:version', () => app.getVersion());
ipcMain.handle('backup:export', async (_event, data) => {
  if (!isValidDatabase(data)) throw new Error('لا يمكن إنشاء نسخة من بيانات غير صالحة.');
  const result = await dialog.showSaveDialog(mainWindow, {
    title: 'حفظ نسخة احتياطية',
    defaultPath: `INFINITY-Business-Backup-${new Date().toISOString().slice(0, 10)}.json`,
    filters: [{ name: 'Business OS Backup', extensions: ['json'] }]
  });
  if (result.canceled || !result.filePath) return { canceled: true };
  await fs.writeFile(result.filePath, JSON.stringify(data, null, 2), 'utf8');
  return { canceled: false, filePath: result.filePath };
});
ipcMain.handle('backup:import', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'استعادة نسخة احتياطية',
    properties: ['openFile'],
    filters: [{ name: 'Business OS Backup', extensions: ['json'] }]
  });
  if (result.canceled || !result.filePaths[0]) return { canceled: true };
  const raw = await fs.readFile(result.filePaths[0], 'utf8');
  if (Buffer.byteLength(raw, 'utf8') > 30 * 1024 * 1024) throw new Error('ملف النسخة الاحتياطية كبير جدًا.');
  const parsed = JSON.parse(raw);
  if (!isValidDatabase(parsed)) throw new Error('هذا الملف ليس نسخة احتياطية متوافقة مع البرنامج.');
  await writeDatabase(parsed);
  return { canceled: false, data: parsed };
});
ipcMain.handle('app:openExternal', async (_event, url) => {
  if (typeof url !== 'string' || !url.startsWith('https://')) throw new Error('الرابط غير مسموح.');
  await shell.openExternal(url);
  return true;
});

app.whenReady().then(() => {
  app.setAppUserModelId('com.infinitymen2.businessos');
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
