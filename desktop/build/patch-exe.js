// Cambia ícono y metadatos del .exe de Electron sin necesidad de Wine.
// Uso: node patch-exe.js "<ruta a KIKO RRHH.exe>"
const fs=require('fs'),path=require('path'),R=require('resedit');
const f=process.argv[2];
const exe=R.NtExecutable.from(fs.readFileSync(f),{ignoreCert:true});
const res=R.NtExecutableResource.from(exe);
const ico=R.Data.IconFile.from(fs.readFileSync(path.join(__dirname,'icon.ico')));
R.Resource.IconGroupEntry.replaceIconsForResource(res.entries,R.Resource.IconGroupEntry.fromEntries(res.entries)[0].id,1033,ico.icons.map(i=>i.data));
const vi=R.Resource.VersionInfo.fromEntries(res.entries)[0];
vi.setStringValues({lang:1033,codepage:1200},{ProductName:'KIKO RRHH',FileDescription:'KIKO RRHH',CompanyName:'KIKO RRHH',OriginalFilename:'KIKO RRHH.exe',InternalName:'KIKO RRHH'});
vi.setFileVersion(0,1,0,0,1033);vi.setProductVersion(0,1,0,0,1033);
vi.outputToResourceEntries(res.entries);res.outputResource(exe);
fs.writeFileSync(f,Buffer.from(exe.generate()));console.log('Ícono y metadatos aplicados:',f);
