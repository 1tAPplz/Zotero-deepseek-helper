// Offline integration test. The mocks hold all preferences, files and API responses in memory.
const assert = require('node:assert/strict'),path=require('path'),fs=require('fs');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 try {
 const p=await browser.newPage({viewport:{width:980,height:840},colorScheme:'light'});
 p.setDefaultTimeout(4000);
 const err=[];
 p.on('pageerror',e=>err.push(e.message));
 p.on('console',m=>{if(m.type()==='error')console.error(m.text())});
 await p.route('**/*',r=>r.abort());
 await p.evaluate(()=>{
  const files=window.files={}, prefs=window.prefs={'deepseekHelper.apiKey':'mock-only'};
  window.calls=[];window.copied='';
  window.PathUtils={join:(...q)=>q.join('/'),homeDir:'memory:',profileDir:'memory:profile'};
  window.IOUtils={exists:async f=>f in files,makeDirectory:async()=>{},readUTF8:async f=>files[f],writeUTF8:async(f,s)=>{files[f]=s},remove:async f=>{delete files[f]}};
  window.Services={wm:{getEnumerator:()=>[]},prompt:{alert:(w,t,m)=>console.error(m),confirm:()=>false}};
  window.Zotero={debug:()=>{},Prefs:{get:k=>prefs[k],set:(k,v)=>prefs[k]=v},
    Utilities:{Internal:{copyTextToClipboard:x=>window.copied=x}},
    Items:{get:id=>({id,libraryID:1,key:id===1?'A2':'S'+id,isPDFAttachment:()=>[2,3,5].includes(id),parentID:({2:1,3:1,5:4})[id],
      isRegularItem:()=>[1,4,6].includes(id),getField:f=>f==='title'?({1:'Spacing and retrieval in long-term learning',4:'Feedback and the timing of practice',6:'How learners monitor their progress'})[id]:'',getAttachments:()=>id===1?[2]:[5]})},
    PDFWorker:{getFullText:async id=>({text:id===2?'H₂O content\fdynamic equi-\nlibrium':'Paper B'})},
    HTTP:{request:async(method,url,o)=>{
     const req=o.body?JSON.parse(o.body):{};calls.push(req);
     if(window.response)return window.response(method,req);
     return {status:200,responseText:JSON.stringify({choices:[{message:{content:'**示例答复** · 模拟数据\n\n| 练习方式 | 观察周期 | 测量指标 |\n| --- | --- | --- |\n| 间隔练习 | 7 天 | 延迟回忆率 |\n| 集中练习 | 7 天 | 延迟回忆率 |\n\n两组的观察周期一致，解读结果时还需核对练习次数和分组方式。'}}],usage:{prompt_tokens:200,completion_tokens:60}})};
    }}};
  window.ctx={title:"Spacing and retrieval in long-term learning",itemKey:"A2",hasDoc:true,attachmentID:2,itemID:1,libraryID:1,workspaceDir:'demo/ws',docDir:'demo',historyPath:'demo/history.json'};
 });
 await p.addScriptTag({path:path.resolve('bootstrap.js')});
 await p.evaluate(()=>DeepSeekHelper.buildAssistantWindow(window,'','chat',ctx));
 const sel=s=>p.locator('#ds-'+s),shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,name+'.png')})};
 await sel('cards').waitFor();
 assert.equal(await p.evaluate(()=>calls.length),0);
 await shot('首页');
 await sel('settings-toggle').click(); await sel('manual-model').fill('test-model');
 await sel('save').click();assert.equal(await sel('model').inputValue(),'test-model');
 await sel('settings-toggle').click();await sel('file-tools').check();await sel('cancel').click();assert(!await sel('file-tools').isChecked());
 await sel('cards').locator('button').nth(2).click();
 assert.match(await sel('input').inputValue(),/Markdown 表格/);assert.equal(await p.evaluate(()=>calls.length),0);
 await sel('input').fill('请比较文中两组的研究设计，把观察周期与评价指标整理成表格。');
 await sel('input').press('Enter');await p.locator('.msg table').waitFor();
 assert.equal(await p.evaluate(()=>calls[0].model),'test-model');
 await p.locator('.assistant button').first().click();
 assert.match(await p.evaluate(()=>copied),/示例答复/);
 await shot('对话');

 const panel=p.locator('dialog.ds-panel[open]').last(),btn=(label)=>panel.getByRole('button',{name:label,exact:true});
 await p.evaluate(()=>{
    window.launched=[];window.notes=[];window.opened=[];
    Zotero.Item=class { setNote(v){this.html=v} async saveTx(){notes.push({id:this.parentID,lib:this.libraryID,html:this.html})} };
    Zotero.isWin=true;Zotero.launchFile=(...a)=>launched.push(a);Zotero.launchFileWithApplication=(...a)=>launched.push(a);
    window.appName="C:\\Office\\EXCEL.EXE";
    window.ChromeUtils={importESModule:()=>({FilePicker:class{
      init(){}appendFilters(){}get file(){return appName}get returnOK(){return 0}async show(){return 0}
    }})};
    Zotero.Reader={open:(...args)=>opened.push(args)};
    const item=Zotero.Items.get;
    Zotero.getMainWindow=()=>({ZoteroPane:{getSelectedItems:()=>[item(4),item(2),item(1)],
      getSelectedCollection:()=>({getChildItems:()=>[item(1),item(4),item(6)]})}});
    window.openGroup=DeepSeekHelper.openAssistant;
    DeepSeekHelper.openAssistant=(q,a,g)=>{window.group=g;window.compare=q};
 });
 const mine=sel('actions').getByText("我的模板");
 await mine.click();await panel.locator("input").fill("研究设计");await panel.locator("textarea").fill("请列出观察周期、分组与测量指标。");
 await btn('保存模板').click();await btn('关闭').click();await mine.click();await btn('插入提问').click();
 assert.match(await sel("input").inputValue(),/观察周期/);assert.equal(await p.evaluate(()=>calls.length),1);
 await sel('input').fill('');
 await sel('scope').click();await btn('当前集合').click();
 await btn('全选筛选结果').click();assert.equal(await panel.locator(':checked').count(),3);
 await shot('文献范围');
 await btn('文库选中项').click();assert.equal(await panel.locator(':checked').count(),2);
 await btn('打开阅读').click();
 assert.equal(await p.evaluate(()=>group.docs.length),2);
 assert.equal(await p.evaluate(()=>DeepSeekHelper.groupContext([...group.docs].reverse()).historyPath===group.historyPath),true);
 await p.locator('.assistant').getByText('存为笔记').click();await panel.locator('textarea').fill('<img src=x onerror=1> & test');
 await btn('保存笔记').click();
 assert.equal(await p.evaluate(()=>notes.length===1 && notes[0].id===1 && notes[0].lib===1 && notes[0].html.includes('&lt;img')&&!notes[0].html.includes('<img')),true);
 await p.locator('.assistant').getByText('外部应用').click();await btn('关闭').click();
 assert.equal(await p.evaluate(()=>launched.length),0);
 await p.locator('.assistant').getByText('外部应用').click();await btn('保存并打开').click();
 assert.equal(await p.evaluate(()=>launched.length===1&&launched[0][0].endsWith('.txt')&&files[launched[0][0]].includes("示例答复")),true);
 await p.locator('.assistant').getByText('核对表格').click();await shot('核对表格');
 await panel.locator('td input').first().fill('=1+1');
 await btn('导出 JSON').click();await btn('导出 CSV').click();
 assert.equal(await p.evaluate(()=>Object.entries(files).some(([k,v])=>k.endsWith('.csv')&&v.startsWith('\ufeff')&&v.includes("'=1+1"))),true);
 assert.equal(await p.evaluate(()=>Object.entries(files).some(([k,v])=>k.startsWith('demo/ws/')&&k.endsWith('.json')&&JSON.parse(v).rows[1][0]==='=1+1'&&JSON.parse(v).sources[0].key==='A2')),true);
 await btn('收藏到数据表').click();await sel('tables').click();await panel.locator('.ds-record').click();
 assert.equal(await panel.locator('td input').first().inputValue(),'=1+1');
 await panel.locator('td input').first().fill('间隔练习');await btn('外部应用').click();
 await p.evaluate(()=>window.appName='C:\\Windows\\cmd.exe');await btn('选择其他应用…').click();
 assert.match(await panel.locator('.ds-feedback').innerText(),/请选择/);
 await p.evaluate(()=>window.appName='C:\\Office\\EXCEL.EXE');await btn('选择其他应用…').click();
 await shot('外部应用');
 assert.equal(await p.evaluate(()=>launched.length),1);await btn('保存并打开').click();
 assert.equal(await p.evaluate(()=>launched.length===2 && launched[1][0].endsWith('.csv')&&launched[1][1]===appName),true);
 await btn('保存新版本').click();assert.equal(await p.evaluate(()=>JSON.parse(files['demo/tables.json']).length),2);
 await p.evaluate(async()=>{
    const d=DeepSeekHelper;
    if(d.csv([['-1.56e-5','  @bad','a"b']])!=='\ufeff"-1.56e-5","\'  @bad","a""b"\r\n')throw Error('CSV escaping');
    try{await d.scopedCall('read_document',{doc_id:'D3'},group,{});throw Error('outside scope')}catch(e){if(!e.message.includes('doc_id'))throw e}
    let step=0;
    window.response=()=>({status:200,responseText:JSON.stringify({choices:[{message:step++?{content:'比较 [[D1:p2]] [[D2:p1]] [[D1:p9]]'}:{tool_calls:[
      {id:'a',function:{name:'search_document',arguments:'{"doc_id":"D1","query":"equilibrium"}'}},
      {id:'b',function:{name:'read_document',arguments:'{"doc_id":"D2","start_page":1}'}}
    ]}}]})});
    const answer=await d.callDeepSeek("test",[],{docContext:group,returnUsage:true});
    if(!calls.at(-1).messages.at(-1).content.includes('Paper B')||!calls.at(-1).tools.every(t=>t.function.parameters.required.includes('doc_id')))throw Error('scope tools');
    window.response=null;window._deepseekDocCtx=group;
    const node=d.appendChatBubble(document,document.getElementById('ds-result'),'assistant',answer.content,answer);
    if(node.querySelectorAll('.ds-cite').length!==2 || !node.textContent.includes('[[D1:p9]]'))throw Error('page filter');
    for(const b of node.querySelectorAll('.ds-cite'))await b.onclick();
    if(opened[0][0]!==2||opened[0][1].pageIndex!==1||opened[1][0]!==5)throw Error("wrong article");
    const data=[{role:"user",content:"请对比两篇论文的研究设计，并标出原文位置。"},{...answer,role:"assistant",
      content:"**研究设计对照 · 模拟示例**\n\n| 文献 | 研究重点 | 原文 |\n| --- | --- | --- |\n| D1 | 练习的时间安排 | [[D1:p2]] |\n| D2 | 反馈时机 | [[D2:p1]] |\n\n两篇论文关注的干预因素不同。对比研究结果前，需要核对测量时间和评价指标。"}];
    await d.saveHistory(group,data);
    if((await d.loadHistory(ctx)).conversation.some(m=>m.pages))throw Error('history leak');
    node.remove();window._deepseekDocCtx=ctx;d.openAssistant=openGroup;
    calls.splice(1);
 });

 await p.keyboard.press('Control+f');await sel('query').fill('间隔练习');assert.equal(await sel('matches').innerText(),'1 / 1');
 await p.keyboard.press('Escape');
 const menu=async id=>{await sel('more-toggle').click();await sel(id).click()};
 await menu('export');await p.waitForFunction(()=>Object.keys(files).some(k=>k.endsWith('.md')));
 assert(await p.evaluate(()=>Object.entries(files).some(([k,v])=>k.endsWith('.md')&&v.includes('示例答复')&&!v.includes('mock-only'))));
 await menu('clear');await sel('undo-clear').waitFor();await sel('undo-clear').click();
 await p.locator('.assistant table').waitFor();
 await sel('backend-toggle').click();await p.locator('[data-value=openai]').click();
 assert.notEqual(await sel('model').inputValue(),'test-model');
 await sel('input').fill('错误测试');await sel('run').click();await p.waitForFunction(()=>document.getElementById('ds-status').textContent==='失败');
 await sel('backend-toggle').click();await p.locator('[data-value=api]').click();
 await sel('input').fill('下一条');await sel('run').click();await p.waitForFunction(()=>calls.length===2);
 assert.equal(await p.evaluate(()=>JSON.stringify(calls[1]).includes('错误测试')||JSON.stringify(calls[1]).includes('请求失败')),false);
 await p.evaluate(()=>DeepSeekHelper.insertSelection(window,'H₂O paper','translate_zh'));
 assert.match(await sel('input').inputValue(),/翻译.*\n+H₂O paper/s);
 await p.evaluate(async()=>{
  const d=DeepSeekHelper;
  if(!(await d.toolSearchDocument({query:'H2O'},ctx)).includes('第 1 页'))throw Error('subscript');
  if(!(await d.toolSearchDocument({query:'equilibrium'},ctx)).includes('第 2 页'))throw Error('hyphen');
  if((await d.getDocumentText({...ctx,attachmentID:3})).pages[0]!=='Paper B')throw Error('attachment');
  let step=0;window.response=(method,req)=>({status:200,responseText:JSON.stringify({choices:[{message:step++?{content:'complete'}:{tool_calls:[{id:'a',function:{name:'write_file',arguments:'{}'}}]}}]})});
  const orig=d.executeFileTool;let invoked=false;d.executeFileTool=()=>{invoked=true};
  await d.callDeepSeek('demo',[],{docContext:ctx,useTools:false});
  d.executeFileTool=orig;
  if(invoked||!calls.at(-1).messages.at(-1).content.includes('未启用'))throw Error('tool gating');
  window.response=null;
  const backup=files['demo/history.backup.json'];files[ctx.historyPath]='broken';
  const fromBackup=await d.loadHistory(ctx);if(!fromBackup.conversation.length)throw Error('recovery');
  await d.saveHistory(ctx,fromBackup.conversation);
  if(files['demo/history.backup.json']!==backup)throw Error('overwrote backup');
 });
 await p.evaluate(()=>{window.cancelled=0;Zotero.HTTP.request=(method,url,options)=>new Promise((resolve,reject)=>options.cancellerReceiver(()=>{window.cancelled++;reject(new Error("abort"))}))});
 await sel('input').fill('待取消');await sel('run').click();await sel('stop').click();
 await p.waitForFunction(()=>document.getElementById('ds-status').textContent==='已停止');
 assert.equal(await p.evaluate(()=>cancelled),1);
 await p.evaluate(async()=>{
  const seen=new Set();
  window.ChromeUtils={importESModule:()=>({Subprocess:{call:async o=>{
    const code=new TextDecoder('utf-16le').decode(Uint8Array.from(atob(o.arguments.at(-1)),t=>t.charCodeAt(0)));
    if(code.includes("mock-only")||o.environment.DEEPSEEK_API_KEY!=='mock-only')throw Error('DSH key');
    const prompt=code.match(/^\$promptPath = '([^']+)'/m)[1];
    if(seen.has(prompt))throw Error('temporary file collision');
    seen.add(prompt);
    const status=code.match(/^\$statusPath = '([^']+)'/m)[1];
    const out=code.match(/^\$outPath = '([^']+)'/m)[1];
    files[status]="0";files[out]=files[prompt];
    return {stdin:{close:async()=>{}},wait:async()=>({exitCode:0})};
  }}})};
  const answers=await Promise.all(['A','B'].map(q=>DeepSeekHelper.runDsh(q,'mock')));
  if(answers.join('')!=='AB'||Object.keys(files).some(n=>n.includes('job-')))throw Error('DSH cleanup');
 });
 await p.emulateMedia({colorScheme:'dark'});
 await p.setViewportSize({width:490,height:680});await shot('窄窗口');
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.setViewportSize({width:980,height:840});
 await p.emulateMedia({colorScheme:'light'});
 await p.evaluate(()=>DeepSeekHelper.buildAssistantWindow(window,'','chat',DeepSeekHelper.groupContext(group.docs.slice().reverse())));
 await p.locator('.ds-cite').first().waitFor();
 assert.equal(await p.locator('.ds-cite').count(),2);
 await p.locator('.ds-cite').last().click();assert.equal(await p.evaluate(()=>opened.at(-1)[0]),5);
 await shot('联合阅读');
 await p.locator('.assistant').getByText('存为笔记').click();
 await panel.locator('select').selectOption({index:1});await btn('保存笔记').click();
 assert.equal(await p.evaluate(()=>notes.at(-1).id),4);

 // Version 1.3: restored responses, template interchange, cross-group matrix, and native exports.
 await p.evaluate(()=>{
   PathUtils.parent=p=>p.slice(0,p.lastIndexOf('/'));
   IOUtils.write=async(p,b)=>{files[p]=b};
   Zotero.Items.getByLibraryAndKeyAsync=async(lib,key)=>Zotero.Items.get(key==="A2"?1:4);
   window.startCalls=calls.length;
 });
 await mine.click();await btn('分享模板').click();await btn('复制 JSON').click();
 const pack=JSON.parse(await p.evaluate(()=>copied));
 assert.deepEqual(Object.keys(pack.templates[0]),['name','prompt']);
 assert.equal(pack.templates.length,1);
 await btn("导出模板包").click();await btn("关闭").click();await btn("导入模板").click();
 const json=panel.getByLabel("模板包 JSON");
 await json.fill('{"format":"bad"}');await btn('预览内容').click();
 assert.match(await panel.locator(".ds-feedback").innerText(),/请使用/);
 pack.templates.push({name:"研究设计",prompt:"提取样本量、样本选择标准与主要指标，区分方法和结果。",extra:"ignore"},
   {name:"证据分级",prompt:"逐篇核查证据来源和原文依据，标出限制与值得进一步验证的问题。"});
 await json.fill(JSON.stringify(pack,null,2));await btn('预览内容').click();
 await shot('模板导入');assert.equal(await panel.locator(':checked').count(),2);
 await btn("导入所选").click();
 assert.equal(await panel.locator("input").first().inputValue(),"研究设计 (2)");
 assert.equal(await p.evaluate(()=>prefs['deepseekHelper.readingTemplates'].includes("ignore")),false);

 await btn("导入模板").click();
 await p.evaluate(data=>{
   const path="C:\\samples\\templates.json";
   files[path]=data;
   IOUtils.stat=async p=>({size:files[p].length});
   window.ChromeUtils={importESModule:()=>({FilePicker:class{
     init(){}appendFilter(){}get file(){return path}get returnOK(){return 0}async show(){return 0}
   }})};
 },fs.readFileSync("通用阅读模板.json","utf8"));
 await btn("选择文件…").click();
 assert.equal(await panel.locator('input:checked').count(),8);
 await shot('示例模板');
 await panel.locator('input:checked').first().uncheck();
 await btn("导入所选").click();
 assert.equal(await p.evaluate(()=>JSON.parse(prefs['deepseekHelper.readingTemplates']).length),10);

 await btn("关闭").click();
 await p.locator('.assistant').getByText("外部应用").click();
 await panel.getByLabel("文件格式").selectOption("docx");await btn("仅保存").click();
 assert(await p.evaluate(()=>Object.keys(files).some(k=>k.endsWith('.docx')&&files[k][0]===80)));
 await btn("关闭").click();
 await p.locator('.assistant').getByText("核对表格").click();
 await btn("加入矩阵").click();await panel.getByLabel("综述主题",{exact:true}).fill("学习策略与长期记忆");
 await shot("来源匹配");
 await panel.locator(".ds-review-import select").first().selectOption("");
 await btn("确认加入").click();
 assert.match(await panel.locator(".ds-feedback").innerText(),/未匹配/);
 await panel.locator(".ds-review-import select").first().selectOption("D1");
 await btn("确认加入").click();
 await panel.locator(".ds-row-link").first().waitFor();
 assert.equal(await panel.locator(".ds-row-link").count(),2);
 await btn('撰写综述').click();assert.match(await panel.locator(".ds-feedback").innerText(),/已核对/);
 await panel.locator(".ds-row-link").first().click();await panel.locator('.ds-cite').click();
 assert.deepEqual(await p.evaluate(()=>opened.at(-1)),[2,{pageIndex:1}]);
 await panel.getByLabel("核对状态").selectOption("已核对");await btn("保存修改").click();
 assert.equal(await panel.locator(".ds-cite").count(),2);
 await panel.locator(".ds-cite").last().click();assert.equal(await p.evaluate(()=>opened.at(-1)[0]),5);
 await shot("综述矩阵");
 await panel.getByLabel("搜索矩阵").fill("Feedback");assert.equal(await panel.locator(".ds-tag").count(),1);
 await btn("导出 JSON").click();
 assert(await p.evaluate(()=>Object.keys(files).some(k=>k.includes("综述矩阵-")&&JSON.parse(files[k]).rows.length===1)));
 await panel.getByLabel("搜索矩阵").fill("");
 await btn("导出 XLSX").click();
 assert(await p.evaluate(()=>Object.keys(files).some(k=>k.endsWith('.xlsx')&&files[k][0]===80)));
 await btn("外部应用").click();await panel.getByLabel("文件格式").selectOption("xlsx");await btn("保存并打开").click();
 assert(await p.evaluate(()=>launched.at(-1)[0].endsWith('.xlsx')));
 await btn("撰写综述").click();
 const draft=await sel('input').inputValue();assert.match(draft,/Spacing/);assert.doesNotMatch(draft,/Feedback/);
 assert(await p.evaluate(()=>calls.length===startCalls));
 assert.equal(await p.locator("dialog[open]").count(),0);
 await p.locator('.assistant').getByText("核对表格").click();
 await btn("加入矩阵").click();await btn("确认加入").click();
 assert.match(await panel.locator('.ds-feedback').innerText(),/均已存在/);
 await btn("关闭").click();await btn("关闭").click();
 await sel('review').click();
 await panel.getByLabel("筛选状态").selectOption("已核对");
 assert.equal(await panel.locator(".ds-row-link").count(),1);
 await p.setViewportSize({width:490,height:670});await p.emulateMedia({colorScheme:"dark"});
 assert(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
 await shot("矩阵窄窗口");await btn("关闭").click();
 await p.evaluate(async()=>{
   const d=DeepSeekHelper;
   const saved=await d.reviewData(group);
   const another=await d.reviewData({...group.docs[0],docDir:PathUtils.join(PathUtils.parent(group.docDir),"a")});
   if(another.rows.length!==2 || !files[another.path+'.bak'])throw Error("cross group data or backup");
   if((await d.reviewData({...group,libraryID:2})).rows.length)throw Error("library isolation");
   const writes=await Promise.allSettled([d.saveReview(saved,saved.rows.slice(1)),d.saveReview(another,[])]);
   if(writes[0].status!=='fulfilled'||writes[1].status!=='rejected')throw Error('concurrent writes');
   files[saved.path]="invalid";
   try{await d.reviewData(group);throw Error("accepted corrupted data");}catch(e){if(e.message==="accepted corrupted data")throw e;}
   if(files[saved.path]!=="invalid")throw Error('overwrote damaged file');
 });

 assert.deepEqual(err,[]);console.log('PASS: review, conflict, scope, template exchange, Office export, saved custom templates, restored group history, multi-document scope, citation gating, notes, table revisions, CSV, JSON, native launch mock, startup, settings, model, templates, local chat, Markdown, copy/search/export, undo, failed-turn filtering, translation, cache, PDF search, file toggle, backup, cancellation, isolated DSH mocks, narrow layout');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
