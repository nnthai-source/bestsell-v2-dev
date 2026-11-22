import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
const stage=process.argv[2];
const worker=(await import(pathToFileURL(join(stage,'worker/index.js')))).default;
const db=new DatabaseSync(':memory:');
const root=join(stage,'drizzle');
const journal=JSON.parse(readFileSync(join(root,'meta/_journal.json'),'utf8'));
for(const {tag} of journal.entries) db.exec(readFileSync(join(root,tag+'.sql'),'utf8'));
const sha256=t=>createHash('sha256').update(t).digest('hex');
const seedUser=db.prepare('INSERT INTO users (id,email,alias,phone,organization_name,password_hash,platform_role,email_verified_at,mfa_enabled,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)');
const seedMem=db.prepare('INSERT INTO store_memberships (id,user_id,store_id,store_name,role,status,invited_by,created_at) VALUES (?,?,?,?,?,?,?,?)');
seedUser.run('owner1','m@example.test','M','','M','test_hash','user','2026-11-20',0,'active','2026-11-20','2026-11-20');
seedUser.run('owner2','a@example.test','A','','A','test_hash','user','2026-11-20',0,'active','2026-11-20','2026-11-20');
seedUser.run('editor','e@example.test','E','','M','test_hash','user','2026-11-20',0,'active','2026-11-20','2026-11-20');
seedMem.run('mem-owner1','owner1','mocvi-farm','M','tenant_owner','active','seed','2026-11-20');
seedMem.run('mem-owner2','owner2','aurasleep-demo','A','tenant_owner','active','seed','2026-11-20');
seedMem.run('mem-editor','editor','mocvi-farm','M','content_editor','active','seed','2026-11-20');
const seed=db.prepare('INSERT INTO staging_sessions VALUES (?,?,?,?,?,?,?,?,?)');
const tokens=['d'.repeat(64),'e'.repeat(64),'f'.repeat(64)];
seed.run(sha256(tokens[0]),'owner1','m@example.test','M','tenant_owner','mocvi-farm','M','2026-11-20','2099-01-01');
seed.run(sha256(tokens[1]),'owner2','a@example.test','A','tenant_owner','aurasleep-demo','A','2026-11-20','2099-01-01');
seed.run(sha256(tokens[2]),'editor','e@example.test','E','content_editor','mocvi-farm','M','2026-11-20','2099-01-01');
const env={DB:{prepare(sql){return {bind(...args){const stmt=db.prepare(sql);return {
 first:async()=>stmt.get(...args),all:async()=>({results:stmt.all(...args)}),run:async()=>stmt.run(...args)
};}};}}};
const origin='https://staging.example';
const [owner,other,editor]=tokens;
const call=(path,method='GET',token,body,source=origin)=>worker.fetch(new Request(origin+path,{
 method,headers:{...(token?{Cookie:'bs_staging_sid='+token}:{}),
 ...(method!=='GET'?{Origin:source,'Content-Type':'application/json'}:{})},
 body:body===undefined?undefined:JSON.stringify(body)
}),env);
const draft='/api/re-projects/solaris/draft';
const publish='/api/re-projects/solaris/publish';
const leads='/api/re-projects/solaris/leads';
const page='/api/public/re-projects/mocvi-farm/solaris';
const lead={name:'Khách thử',phone:'0900 111 222',email:'lead@example.test',interest:'Nhận bảng giá'};
assert.equal((await call(draft)).status,401);
assert.equal((await call(draft,'PUT',editor,{project:{projectName:'No'}})).status,403);
assert.equal((await call(draft,'PUT',owner,{project:{projectName:'No'}},'https://other.example')).status,403);
assert.equal((await call(draft,'PUT',owner,{project:{projectName:'Solaris',tagline:'Dự án mẫu',
 utilityGroups:[{name:'Công viên'}],salesPolicy:{defaultYears:20},internalNote:'draft-only'}})).status,200);
assert.equal((await call(draft,'GET',other)).status,404);
assert.equal((await (await call('/api/re-projects','GET',owner)).json()).projects.length,1);
assert.equal((await call(page)).status,404);
assert.equal((await call(page+'/leads','POST',undefined,lead)).status,404);
assert.equal((await call(publish,'POST',owner)).status,200);
const publicProject=(await (await call(page)).json()).project;
assert.equal(publicProject.projectName,'Solaris');
assert.equal(publicProject.tagline,'Dự án mẫu');
assert.deepEqual(publicProject.utilityGroups,[{name:'Công viên'}]);
assert.equal(publicProject.salesPolicy.defaultYears,20);
assert.equal(publicProject.internalNote,undefined);
assert.equal((await call(draft,'PUT',owner,{project:{projectName:'Solaris nháp'}})).status,200);
assert.equal((await (await call(page)).json()).project.projectName,'Solaris');
assert.equal((await call(page+'/leads','POST',undefined,{...lead,phone:'12'})).status,400);
const created=await call(page+'/leads','POST',undefined,lead);
assert.equal(created.status,201);
const {id}=await created.json();
assert.equal((await call(leads)).status,401);
assert.deepEqual((await (await call(leads,'GET',other)).json()).leads,[]);
assert.equal((await call(leads+'/'+id,'PATCH',other,{status:'Đã liên hệ'})).status,404);
assert.equal((await call(leads+'/'+id,'PATCH',owner,{status:'Đã liên hệ'})).status,200);
const result=(await (await call(leads,'GET',owner)).json()).leads[0];
assert.equal(result.status,'Đã liên hệ');
assert.equal(result.email,lead.email);
assert.equal((await call('/api/public/re-projects/aurasleep-demo/solaris')).status,404);
const draftBeforeRename = (await (await call(draft, 'GET', owner)).json());
const projectPath = '/api/re-projects/' + draftBeforeRename.projectId;
const rename = (slug, token = owner) => call(projectPath + '/slug', 'PATCH', token, {slug});
assert.equal((await call(projectPath + '/slug', 'PATCH', undefined, {slug:'solaris-b'})).status, 401);
assert.equal((await rename('solaris-b', other)).status, 403);
assert.equal((await rename('admin')).status, 400);
assert.deepEqual((await (await rename('solaris')).json()).oldSlugs, []);

const publicEnv = {...env, ASSETS:{fetch:async () => new Response('<html><head></head></html>')}};
const visit = path => worker.fetch(new Request(origin + path), publicEnv);
for(const slug of ['solaris-b', 'solaris-c']) assert.equal((await rename(slug)).status, 200);
for(const path of ['/solaris','/solaris-b/']) {
 const redirect = await visit(path);
 assert.equal(redirect.status, 302);
 assert.equal(redirect.headers.get('location'), '/solaris-c');
}
assert.equal((await visit('/solaris-c/')).status, 200);
const renamed = await (await call(projectPath + '/draft', 'GET', owner)).json();
assert.equal(renamed.projectId, draftBeforeRename.projectId);
assert.equal(renamed.siteId, draftBeforeRename.siteId);
assert.deepEqual(renamed.project, {...draftBeforeRename.project, slug:'solaris-c'});
const renamedPublic = await (await call('/api/public/re-projects/mocvi-farm/' + renamed.projectId)).json();
assert.deepEqual(renamedPublic.project, {...publicProject, slug:'solaris-c'});
assert.equal((await (await call(projectPath + '/leads', 'GET', owner)).json()).leads[0].id, id);
assert.equal((await call('/api/re-projects', 'POST', other, {project:{slug:'solaris-b',projectName:'Collision'}})).status, 409);
assert.deepEqual((await (await rename('solaris')).json()).oldSlugs.sort(), ['solaris-b','solaris-c']);
assert.equal((await visit('/solaris')).status, 200);
assert.equal((await visit('/solaris-c')).headers.get('location'), '/solaris');
console.log('PASS: Real estate migrations, project drafts, versioned publication, lead validation, status and store isolation');
