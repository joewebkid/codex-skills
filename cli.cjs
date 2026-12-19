#!/usr/bin/env node
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawnSync,spawn}=require('node:child_process');
const {createHash,randomUUID}=require('node:crypto');
const catalog=require('./catalog.json');
const names=Object.keys(catalog);
const argv=process.argv.slice(2);
let ru=argv.includes('--ru')||(!argv.includes('--en')&&Intl.DateTimeFormat().resolvedOptions().locale.startsWith('ru'));
const say=(en,rus)=>ru?rus:en;
const cwd=process.cwd();
const home=path.resolve(process.env.CODEX_HOME||path.join(os.homedir(),'.codex'));
const base=argv.includes('--project')?path.join(cwd,'.agents'):home;
const root=path.join(base,'skills');
const registry=path.join(home,'joe-skills');
const sha=x=>createHash('sha256').update(x).digest('hex');
const receipt=n=>path.join(registry,sha(root).slice(0,20)+'-'+n+'.json');
const exists=fs.existsSync;
function run(cmd,args,opts={}){
  const r=spawnSync(cmd,args,{stdio:'inherit',windowsHide:true,...opts});
  if(r.error||r.status!==0)throw Error(cmd+' '+say('failed','не выполнено')+' ('+(r.error?.code||r.status)+')');
  return r.stdout;
}
function tree(dir){
  const rows=[];
  function walk(p){
    for(const f of fs.readdirSync(p,{withFileTypes:true})){
      const file=path.join(p,f.name);
      if(f.isSymbolicLink())throw Error('Link: '+file);
      if(f.isDirectory())walk(file);
      else if(path.basename(p)==='__pycache__'&&f.name.endsWith('.pyc'))continue;
      else if(f.isFile())rows.push([path.relative(dir,file),sha(fs.readFileSync(file))]);
    }
  }
  walk(dir);
  return sha(JSON.stringify(rows.sort()));
}
function owned(n){
  const dest=path.join(root,n);
  if(!exists(dest)||!exists(receipt(n))||fs.lstatSync(dest).isSymbolicLink())return false;
  const meta=JSON.parse(fs.readFileSync(receipt(n),'utf8'));
  return meta.path===dest&&meta.digest===tree(dest);
}
function moveAside(n){
  if(!owned(n))throw Error(say('Unmanaged or changed installation, kept: ','Ручная установка или изменения, сохранено: ')+n);
  const target=path.join(base,'joe-skills-backups',n+'-'+randomUUID());
  fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.renameSync(path.join(root,n),target);
  console.log(say('Backup: ','Резервная копия: ')+target);
  return target;
}
function install(n,update){
  const dest=path.join(root,n),rev=catalog[n].revision;
  if(!/^[a-f0-9]{40}$/.test(rev))throw Error('Invalid revision');
  if(exists(dest)){
    if(!update){console.log(say('Keeping ','Сохраняю ')+dest);return;}
    if(!owned(n))throw Error(say('Modified or manual copy preserved: ','Локальные изменения или ручная копия сохранены: ')+dest);
    if(JSON.parse(fs.readFileSync(receipt(n))).revision===rev){console.log(n+' OK');return;}
  }else if(!argv.includes('--project')&&exists(path.join(os.homedir(),'.agents','skills',n,'SKILL.md'))){
    throw Error(say('Existing ~/.agents installation. Check discovery first: ','Есть установка в ~/.agents. Сначала проверьте видимость: ')+n);
  }
  fs.mkdirSync(root,{recursive:true});
  fs.mkdirSync(registry,{recursive:true});
  const tmp=fs.mkdtempSync(path.join(base,'.joe-stage-'));
  const checkout=path.join(tmp,'repo'),stage=path.join(tmp,'skill');
  try{
    const git=(...args)=>run('git',['-c','core.autocrlf=false','-c','core.hooksPath='+path.join(tmp,'no-hooks'),...args],{cwd:tmp,env:{...process.env,GIT_TERMINAL_PROMPT:'0'}});
    git('init','-q',checkout);
    git('-C',checkout,'fetch','-q','--depth=1','https://github.com/joewebkid/'+n+'.git',rev);
    git('-C',checkout,'checkout','-q','--detach',rev);
    const src=n==='charlotka-game-testing'?path.join(checkout,'skills',n):checkout;
    fs.cpSync(src,stage,{recursive:true,filter:f=>path.basename(f)!=='.git'});
    if(!fs.readFileSync(path.join(stage,'SKILL.md'),'utf8').split(/\r?\n/).includes('name: '+n))throw Error('Unexpected skill');
    const digest=tree(stage);
    const old=exists(dest)?moveAside(n):null;
    try{fs.renameSync(stage,dest);}
    catch(e){if(old&&!exists(dest))fs.renameSync(old,dest);throw e;}
    fs.writeFileSync(receipt(n),JSON.stringify({path:dest,revision:rev,digest}));
    console.log('OK '+n+' '+rev.slice(0,7));
  }finally{fs.rmSync(tmp,{recursive:true,force:true});}
}
function discover(){
  return new Promise(resolve=>{
    let program=process.platform==='win32'?'codex.exe':'codex', args=['app-server'];
    if(process.platform==='win32'&&!process.env.PATH.split(';').some(dir=>exists(path.join(dir,'codex.exe')))){
      const shim=process.env.PATH.split(';').map(dir=>path.join(dir,'node_modules','@openai','codex','bin','codex.js')).find(exists);
      if(shim){program=process.execPath;args.unshift(shim);}
    }
    const child=spawn(program,args,{windowsHide:true,stdio:['pipe','pipe','ignore']});
    const timer=setTimeout(()=>finish(null),20000);
    function finish(v){clearTimeout(timer);child.kill();resolve(v);}
    child.on('error',()=>finish(null));child.on('close',()=>finish(null));child.stdin.on('error',()=>finish(null));
    const send=(id,method,params)=>child.stdin.write(JSON.stringify({id,method,params})+'\n');
    require('node:readline').createInterface({input:child.stdout}).on('line',line=>{
      let m;try{m=JSON.parse(line)}catch{return;}
      if(m.id===1&&m.result)send(2,'skills/list',{cwds:[cwd],forceReload:true});
      if(m.id===2)finish(m.result?.data?.[0]?.skills||null);
    });
    send(1,'initialize',{clientInfo:{name:'joe_skills',version:'1.0.0'}});
  });
}

function setup(n,id){
  const revision=exists(receipt(n))&&JSON.parse(fs.readFileSync(receipt(n),'utf8')).revision;
  if(revision&&revision!==catalog[n].revision)throw Error('Update first: '+n);
  if(!owned(n))throw Error('Use an unmodified managed installation: '+n);
  const file=f=>path.join(root,n,f), win=process.platform==='win32';
  if(n==='image-compression')run(process.execPath,[file('scripts/run.cjs'),'--setup']);
  else if(n==='local-browser'){
    if(!win)throw Error('Local Browser requires Windows');
    if(id&&!/^[a-z][a-z0-9_-]{0,47}$/.test(id))throw Error('Use a lowercase profile ID.');
    run('pwsh',['-NoProfile','-File',...(id?[file('scripts/connect.ps1'),'-Id',id,'-Register']:[file('scripts/profiles.ps1'),'list'])]);
  }
  else if(n==='shorts-studio')run(win?'python':'python3',['-B','-X','utf8',file('scripts/setup.py')]);
  else if(n==='voice-director')run(win?'python':'python3',['-B','-X','utf8',file('install.py'),'--runtime-only']);
  else if(n==='charlotka-game-testing')run(win?'pwsh':'bash',win?['-NoProfile','-File',file('setup.ps1')]:[file('setup.sh')]);
  else if(n==='codex-notify')run(process.execPath,[file('scripts/notify.mjs'),'setup']);
  else if(n==='project-orchestrator'){
    const folder=file('assets/codex-agents'),target=path.join(argv.includes('--project')?path.join(cwd,'.codex'):home,'agents');
    fs.mkdirSync(target,{recursive:true});
    const files=fs.readdirSync(folder).filter(f=>f.endsWith('.toml'));
    for(const f of files){
      const dst=path.join(target,f);
      if(exists(dst)&&sha(fs.readFileSync(dst))!==sha(fs.readFileSync(path.join(folder,f))))throw Error('Conflict: '+dst);
    }
    for(const f of files){
      const dst=path.join(target,f);
      if(!exists(dst))fs.copyFileSync(path.join(folder,f),dst,fs.constants.COPYFILE_EXCL);
      console.log('OK '+f);
    }
  }else console.log(say('No mandatory runtime.','Дополнительная установка не требуется.'));
}
const info=n=>console.log(n,'—',catalog[n][ru?'ru':'en']);
async function wizard(){
  const rl=require('node:readline').createInterface({input:process.stdin,crlfDelay:Infinity});
  const lines=rl[Symbol.asyncIterator]();
  const ask=async label=>{process.stdout.write(label+' ');return (await lines.next()).value?.trim()||'';};
  const yes=async label=>/^(y|yes|д|да)$/i.test(await ask(label+' [y/N]'));
  try{
    ru=await ask('1 English / 2 Русский [1]')==='2';
    names.forEach((n,i)=>{process.stdout.write(i+1+' ');info(n);});
    const choice=await ask(say('Numbers separated by commas, all, or Enter to cancel:','Номера через запятую, all или Enter для отмены:'));
    if(!choice)return [];
    const items=choice.split(/[, ]+/).map(s=>names[Number(s)-1]||s);
    if((items.includes('yandex-seo')||items.includes('shorts-studio'))&&!items.includes('all')&&!items.includes('local-browser')&&process.platform==='win32'&&
      await yes(say('Add Local Browser?','Добавить Local Browser?')))items.push('local-browser');
    if(items.includes('shorts-studio')&&!items.includes('all')&&!items.includes('voice-director')&&
      await yes(say('Add Voice Director for optional local speech?','Добавить Voice Director для локальной озвучки?')))items.push('voice-director');
    console.log(root);
    return await yes(say('Install selected skills?','Установить выбранные навыки?'))?items:[];
  }finally{rl.close();}
}
async function main(){
  if(argv.some(x=>x.startsWith('-')&&!['--project','--ru','--en','-g','--global','--help'].includes(x)))throw Error('Unknown option');
  let [op,...items]=argv.filter(x=>!x.startsWith('-'));
  if(argv.includes('--help')||op==='list'){
    console.log('install | update | doctor | remove <name ... | all> [--project] [--ru|--en]\nsetup <name> [browser_id]');
    names.forEach(info);return;
  }
  if(!op){items=await wizard();if(!items.length)return;op='install';}
  if(!['install','doctor','update','remove','setup'].includes(op)||!items.length)throw Error('Use --help');
  if(op==='setup'&&items[0]==='local-browser'&&items.length===2){
    if(argv.includes('--project'))throw Error('MCP registration is global. Use a user installation for this command.');
    return setup(items[0],items[1]);
  }
  if(items.some(n=>n!=='all'&&!names.includes(n)))throw Error('Unknown skill. Use list.');
  let selected=items.includes('all')?names:[...new Set(items)];
  if(op==='update')selected=selected.filter(n=>exists(path.join(root,n)));
  if(!selected.length)return;
  if(selected.some(n=>!names.includes(n)))throw Error('Unknown skill. Use list.');
  if(op==='setup'){
    if(selected.length!==1)throw Error('Choose one skill for setup.');
    return setup(selected[0]);
  }
  for(const n of selected){
    try{
      if(op==='remove'){
        if(!exists(path.join(root,n)))continue;
        moveAside(n);fs.unlinkSync(receipt(n));
      }else if(op==='install'||op==='update')install(n,op==='update');
    }catch(e){console.error(n,e.message);process.exitCode=1;}
  }
  if(op==='remove')return;
  const found=await discover();
  for(const n of selected){
    const file=path.join(root,n,'SKILL.md');
    const seen=found?.filter(x=>x.name===n&&x.enabled)||[];
    const same=seen.some(x=>x.path&&path.relative(path.toNamespacedPath(file),path.toNamespacedPath(x.path))==='');
    const status=!exists(file)?'MISSING':!found?'UNCHECKED':same?'ENABLED':seen.length?'OTHER COPY':'NOT DETECTED';
    console.log(status,n,catalog[n][ru?'ru':'en']);
    if(status!=='ENABLED')process.exitCode=1;
  }
  console.log(say('Restart Codex. Discovery checks cover skill files only.','Перезапустите Codex. Проверка касается только обнаружения навыка.'));
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
