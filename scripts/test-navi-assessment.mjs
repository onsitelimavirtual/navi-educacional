import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync('intelligence/index.html', 'utf8');
const home = readFileSync('index.html', 'utf8');
const auth = readFileSync('assets/navi-auth.js', 'utf8');
const studio = readFileSync('studio/index.html', 'utf8');
const apps = readFileSync('apps/index.html', 'utf8');
const cyber = readFileSync('cyber/index.html', 'utf8');
const studioMigration = readFileSync('supabase/migrations/202612180002_navi_projects_allow_studio.sql', 'utf8');
assert.match(home, /NAVI v4\.1\.0/, 'footer must display NAVI v4.1.0');
assert.doesNotMatch(home, /NAVI v[34]\.0/, 'footer must not retain an old version label');
assert.match(home, /class="footer-links"/, 'footer links must use responsive grouped layout');
assert.match(studioMigration, /'studio'/, 'database constraint must permit Studio lab rows');
assert.match(studio, /from\('navi_projects'\)\.select/, 'Studio must load projects remotely');
assert.match(studio, /from\('navi_projects'\)\.insert/, 'Studio must create remote projects');
assert.match(studio, /from\('navi_projects'\)\.update/, 'Studio must update existing remote projects');
assert.match(studio, /from\('navi_projects'\)\.delete\(\)/, 'Studio must delete remote projects');
assert.match(studio, /navi\.studio\.remote-migrated\.v1/, 'Studio must preserve legacy drafts during migration');
assert.match(studio, /NAVI_AUTH_USER_ID/, 'Studio operations must require an authenticated user');
assert.match(studio, /navi-auth-changed/, 'Studio portfolio must refresh after authentication changes');
assert.match(apps, /from\('navi_projects'\)\.select/, 'Apps must load drafts remotely');
assert.match(apps, /from\('navi_projects'\)\.insert/, 'Apps must create remote drafts');
assert.match(apps, /from\('navi_projects'\)\.update/, 'Apps must update existing remote drafts');
assert.match(apps, /from\('navi_projects'\)\.delete\(\)/, 'Apps must delete remote drafts');
assert.match(apps, /navi\.apps\.remote-migrated\.v1/, 'Apps must preserve legacy drafts during migration');
assert.match(apps, /await window\.NAVI_AUTH_READY/, 'Apps must wait for session resolution before loading drafts');
assert.match(apps, /data-auth-google/, 'Apps must expose the shared Google sign-in control');
assert.match(cyber, /from\('navi_projects'\)\.insert/, 'Cyber exercise reports must be persisted remotely');
assert.match(cyber, /from\('navi_projects'\)\.select/, 'Cyber must load account-scoped exercise history');
assert.match(cyber, /data-auth-google/, 'Cyber must expose the shared Google sign-in control');
assert.match(html, /navi_intelligence_state/, 'Intelligence data must synchronize to the isolated Supabase state table');
assert.match(html, /navi_indicator_runs/, 'Automatic KPI calculations must persist execution history');
assert.match(html, /async function renderKpiHistory/, 'KPI execution history must be visible in the dashboard');
assert.match(html, /function computeAuto/, 'Internal NAVI KPI formulas must be calculated automatically');
const match = html.match(/(function domainResult\(id\)\{[\s\S]*?\})\nfunction renderCriteria/);
assert.ok(match, 'domainResult must exist before renderCriteria');
const calculate = new Function('domains', 'data', 'return (' + match[1] + ')');
const domains = { asg: { criteria: ['A', 'B', 'C'] }, bi: { criteria: ['KPI'] } };

function result(assessments, evidence) {
  const domainResult = calculate(domains, { assessments, evidence });
  return domainResult('asg');
}

let r = result({}, []);
assert.equal(r.score, null, 'unassessed domain must not be reported as 0%');
assert.equal(r.assessed, 0);
assert.equal(r.covered, 0);

r = result({ asg: { 0: { status: 'evidenced', evidenceId: 'e1' } } }, [
  { id: 'e1', domain: 'asg', status: 'unverified' }
]);
assert.equal(r.score, 50, 'declared evidence without review is only partial');
assert.equal(r.covered, 0);

r = result({ asg: { 0: { status: 'evidenced', evidenceId: 'e1' } } }, [
  { id: 'e1', domain: 'bi', status: 'reviewed' }
]);
assert.equal(r.score, 50, 'evidence from another domain must not support criterion');
assert.equal(r.covered, 0);

r = result({ asg: { 0: { status: 'partial', evidenceId: 'e1' } } }, [
  { id: 'e1', domain: 'asg', status: 'reviewed' }
]);
assert.equal(r.score, 50, 'reviewed evidence does not override a partial declaration');
assert.equal(r.covered, 0, 'coverage requires both an evidenced declaration and reviewed linked evidence');

r = result({ asg: { 0: { status: 'evidenced', evidenceId: 'e1' }, 1: { status: 'partial', evidenceId: '' } } }, [
  { id: 'e1', domain: 'asg', status: 'reviewed' }
]);
assert.equal(r.score, 75, 'only assessed criteria enter maturity denominator');
assert.equal(r.assessed, 2);
assert.equal(r.covered, 1);

r = result({ asg: { 0: { status: 'evidenced', evidenceId: 'e1' } } }, [
  { id: 'e1', domain: 'asg', status: 'reviewed' }
]);
assert.equal(r.score, 100);
assert.equal(r.covered, 1);

assert.match(home, /from\('navi_projects'\)\.select/, 'portfolio must load projects from remote Supabase');
assert.match(home, /from\('navi_projects'\)\.insert/, 'new projects must be persisted remotely');
assert.match(home, /from\('navi_projects'\)\.update/, 'existing projects must be updated remotely');
assert.match(home, /activeProjectId=item\.id/, 'opening a project must preserve its remote identity for updates');
assert.match(home, /from\('navi_projects'\)\.delete\(\)/, 'project deletion must be synchronized remotely');
assert.match(home, /user_id:uid/, 'remote project writes must include authenticated owner');
assert.match(home, /await migrateLegacyDrafts\(\)/, 'legacy local drafts must migrate before remote listing');
assert.match(home, /navi-auth-changed/, 'portfolio must refresh when authentication changes');
assert.match(home, /if\(!uid\|\|!client\)/, 'remote writes must require authenticated identity and Supabase client');
assert.match(home, /Não foi possível sincronizar os projetos/, 'sync failures must be visible');
assert.match(auth, /window\.NAVI_AUTH_USER_ID = user\?\.id \|\| null/, 'auth module must publish authenticated user ID');

const piloto = readFileSync('piloto.html', 'utf8');
const platform = readFileSync('assets/navi-platform.js', 'utf8');
for (const [name, page] of [['home', home], ['apps', apps], ['cyber', cyber], ['studio', studio], ['intelligence', html], ['piloto', piloto]]) {
  assert.match(page, /Content-Security-Policy/, name + ' must carry CSP');
  assert.match(page, /contato@limavirtual\.com\.br/, name + ' must show official contact');
  assert.doesNotMatch(page, /onsite\.limavirtual@gmail\.com/, name + ' must not show old contact');
  assert.match(page, /supabase-js@2\.121\.0/, name + ' must pin supabase-js');
  assert.match(page, /navi-platform\.js/, name + ' must register the platform layer');
}
assert.match(home, /builder-feedback/, 'Web generator must show visible validation');
assert.match(apps, /apps-feedback/, 'Apps must show visible validation');
assert.match(piloto, /Piloto assistido|piloto assistido/, 'piloto page must present the assisted pilot');
assert.doesNotMatch(piloto, /pay\.kiwify|R\$\s*\d/, 'piloto page must not invent price or checkout');
assert.match(platform, /navi_licenses/, 'platform layer must read licenses with fallback');
assert.match(platform, /navi_register_visit/, 'platform layer must use the visit counter RPC with fallback');


const tutoriais = readFileSync('tutoriais/index.html', 'utf8');
const qa = readFileSync('qa/index.html', 'utf8');
const termos = readFileSync('termos.html', 'utf8');
const privacidade = readFileSync('privacidade.html', 'utf8');
const manifest = readFileSync('manifest.webmanifest', 'utf8');
const publicPages = [['home', home], ['apps', apps], ['cyber', cyber], ['studio', studio], ['intelligence', html], ['piloto', piloto], ['tutoriais', tutoriais], ['qa', qa], ['termos', termos], ['privacidade', privacidade]];
for (const [name, page] of publicPages) {
  assert.match(page, /v4\.1\.0/, name + ' must display the main version v4.1.0');
  assert.doesNotMatch(page, /Studio 2\.0|plataforma NAVI 3\.0|NAVI v[34]\.0|protótipo local demonstrativo/, name + ' must not display a divergent version seal');
}
assert.match(studio, /NAVI Quality Engine v4\.1\.0/, 'Quality Engine must carry the main version');
assert.match(studio, /NAVI QA Lab v4\.1\.0/, 'QA Lab must carry the main version');
assert.match(studio, /version:'4\.1\.0'/, 'Studio export must carry version 4.1.0');
assert.doesNotMatch(studio, /version:'3\.0'/, 'Studio export must not retain version 3.0');
assert.match(platform, /const NAVI_VERSION = '4\.1\.0'/, 'platform layer must hold the single version constant');
assert.match(manifest, /NAVI v4\.1\.0/, 'PWA manifest must carry the main version');

console.log('NAVI automated regression: PASS — assessment scoring, evidence review, remote CRUD across Web, Apps, Studio and Cyber, account scoping, migration and sync error handling.');
