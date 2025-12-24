import { app, BrowserWindow, screen, ipcMain } from 'electron';
import path from 'path';
import { autoUpdater } from 'electron-updater';
import Store from 'electron-store';

const store: any = new Store();


// Handle creating/removing shortcuts on Windows when installing/uninstalling.


function createWindow() {
    const primaryDisplay = screen.getPrimaryDisplay();
    const { width, height } = primaryDisplay.workAreaSize;

    // Create the browser window.
    const mainWindow = new BrowserWindow({
        width: width,
        height: height,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
        },
        autoHideMenuBar: true, // Hide menu bar for cleaner look
        icon: path.join(__dirname, '../public/favicon.ico') // Assuming we have one, or generic
    });

    // In production, load the local index.html
    // In development, load the vite dev server url
    const isDev = process.env.NODE_ENV === 'development';

    if (isDev) {
        mainWindow.loadURL('http://localhost:3005');
        // Open the DevTools.
        mainWindow.webContents.openDevTools();
    } else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }

    mainWindow.maximize();
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
app.whenReady().then(() => {
    createWindow();

    // Remove default auto-download
    autoUpdater.autoDownload = false;

    // Check for updates logic
    const checkForUpdates = () => {
        const lastCheck = store.get('lastUpdateCheck') as number || 0;
        const now = Date.now();
        const oneWeek = 7 * 24 * 60 * 60 * 1000;

        if (now - lastCheck > oneWeek) {
            console.log('Running weekly update check...');
            autoUpdater.checkForUpdates();
            store.set('lastUpdateCheck', now);
        }
    };

    // Run check on startup
    checkForUpdates();

    // Listen for update available
    autoUpdater.on('update-available', (info) => {
        const lastReminder = store.get('lastUpdateReminder') as number || 0;
        const now = Date.now();
        const twentyFourHours = 24 * 60 * 60 * 1000;

        // If it's been more than 24h since last reminder, notify user
        if (now - lastReminder > twentyFourHours) {
            BrowserWindow.getAllWindows().forEach(win => {
                win.webContents.send('update-reminder', info.version);
            });
            store.set('lastUpdateReminder', now);
        }
    });

    // IPC Handlers for Update
    ipcMain.handle('check-for-updates', () => {
        return autoUpdater.checkForUpdates();
    });

    ipcMain.handle('download-update', () => {
        return autoUpdater.downloadUpdate();
    });

    ipcMain.handle('quit-and-install', () => {
        autoUpdater.quitAndInstall();
    });

    // Forward auto-updater events to renderer
    autoUpdater.on('update-available', (info) => {
        BrowserWindow.getAllWindows().forEach(win => win.webContents.send('update-available', info));
    });

    autoUpdater.on('update-not-available', (info) => {
        BrowserWindow.getAllWindows().forEach(win => win.webContents.send('update-not-available', info));
    });

    autoUpdater.on('update-downloaded', (info) => {
        BrowserWindow.getAllWindows().forEach(win => win.webContents.send('update-downloaded', info));
    });

    autoUpdater.on('error', (err) => {
        BrowserWindow.getAllWindows().forEach(win => win.webContents.send('update-error', err.message));
    });


    app.on('activate', () => {
        // On macOS it's common to re-create a window in the app when the
        // dock icon is clicked and there are no other windows open.
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

// Quit when all windows are closed, except on macOS.
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});



ipcMain.handle('get-displays', () => {
    return screen.getAllDisplays().map(display => ({
        id: display.id,
        label: display.label,
        bounds: display.bounds,
        workArea: display.workArea,
        isPrimary: display.id === screen.getPrimaryDisplay().id
    }));
});
