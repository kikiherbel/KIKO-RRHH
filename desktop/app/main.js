const {app,BrowserWindow,shell,Menu}=require('electron');
const path=require('path');
app.setName('KIKO RRHH');
if(!app.requestSingleInstanceLock()){app.quit()}
let win;
function create(){
  win=new BrowserWindow({width:1366,height:900,minWidth:900,minHeight:600,title:'KIKO RRHH',icon:path.join(__dirname,'icon.png'),backgroundColor:'#f3f5fb',autoHideMenuBar:true,
    webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true}});
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname,'index.html'));
  win.webContents.setWindowOpenHandler(({url})=>{if(/^https?:/.test(url))shell.openExternal(url);return{action:'deny'}});
  win.webContents.on('will-navigate',(e,url)=>{if(/^https?:/.test(url)){e.preventDefault();shell.openExternal(url)}});
}
app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
app.whenReady().then(create);
app.on('window-all-closed',()=>app.quit());
