{
const $=id=>document.getElementById(id);
const toast=m=>{const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),2200)};
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

/* ---------- タブ切り替え ---------- */
const tabs=[[$('t1'),$('p1')],[$('t2'),$('p2')]];
function show(i){tabs.forEach(([t,p],j)=>{t.setAttribute('aria-selected',i===j);p.hidden=i!==j});store.set('qs_tab',i);if(i===1)$('code').focus();if(i===0&&store.get('qs_err'))$('redo').hidden=false}
tabs.forEach(([t],i)=>t.addEventListener('click',()=>show(i)));
show(Number(store.get('qs_tab'))||0);

/* ---------- タブ1：設計 → プロンプト ---------- */
const form=$('design');
const MULTI=['purpose','outs','exclude'];
function data(){const fd=new FormData(form);const d={};for(const [k,val] of fd.entries()){if(MULTI.includes(k))(d[k]=d[k]||[]).push(val);else d[k]=String(val).trim()}MULTI.forEach(k=>d[k]=d[k]||[]);return d}
const num=x=>x===''||x===undefined?NaN:Number(x);
const r2=x=>Math.round(x*100)/100;
function calc(d){const T=num(d.recTime),N=num(d.recN),S=num(d.service),P=num(d.teppan),K=num(d.ikkai);
  return {kankaku:T>0&&N>0?r2(T/N):null,kuru:T>0&&N>=0&&!isNaN(N)?r2(N/T):null,tsukuru:S>0&&P>0&&K>0?r2(K*P/S):null}}
let edited=false;
const OUTS={cmp:'試行回数分の平均（来た人数・平均待ち時間・最長の待ち時間・行列の最大人数）と、去年の記録を並べた比較表',spread:'1回の平均待ち時間が、試行ごとにどのくらいばらつくか（下位1割〜上位1割の範囲）',t30:'1日分について、営業記録と同じ30分ごとの表（並んだ人数・平均待ち時間）',gq:'1日分の、行列の人数の変化のグラフ（横軸：開店からの時間、縦軸：行列の人数）',gh:'試行ごとの平均待ち時間のヒストグラム（去年の記録の位置に線を引く）'};
const CALC={each:'お客さん1人ずつ、到着時刻 → 焼き始める時刻 → 受け取る時刻 の順に計算する（教科書の待ち行列の表と同じ考え方）。1日分の計算は関数にまとめる',min:'時刻を1分ずつ進め、毎分「来る・焼く・渡す」を調べる'};
const DIST={exp:'到着間隔は指数分布の乱数にする（到着間隔 ＝ −平均の到着間隔 × log(1 − random.random())）。ばらばらにやってくる客を表すため',uni:'到着間隔は、0から平均の2倍までの一様な乱数にする（random.uniform(0, 2 × 平均の到着間隔)）',prob:'1分ごとに、確率 KAKURITSU（＝1 ÷ 平均の到着間隔）で1人来るとする（random.random() < KAKURITSU）'};
function isEmpty(d){return !Object.entries(d).some(([k,val])=>k!=='team'&&k!=='purpose'&&k!=='outs'&&(Array.isArray(val)?val.length:val))}
const WAIT={'たこ焼きを受け取る':'到着してから、たこ焼きを受け取るまで（待ち時間 ＝ 受け取る時刻 − 到着時刻）','たこ焼きを焼き始める':'到着してから、たこ焼きを焼き始めるまで（待ち時間 ＝ 焼き始める時刻 − 到着時刻）','会計が終わる':'到着してから、会計が終わるまで'};
function build(d){
  const c=calc(d);const L=[];const sec=(h,x)=>{if(x)L.push('',`【${h}】`,x)};
  const li=a=>a.filter(Boolean).join('\n');const has=x=>x!==undefined&&x!=='';
  L.push('高校「情報Ⅰ」の授業「モデル化とシミュレーション」で、先生の指示により、班で設計した待ち行列のモデルをシミュレーションする Python プログラムを、生成AIに作ってもらう活動をしています。この活動のねらいは、生徒がプログラムを書くことではなく、AIが作ったプログラムが設計どおりかを、生徒が読んでテストして確かめることです。提出物や宿題ではありません。','','次の設計にしたがって、そのまま実行できる Python プログラムの全文を書いてください。');
  sec('目的',li([...d.purpose.map(x=>'- '+x),has(d.purposeOther)&&'- '+d.purposeOther]));
  sec('去年の記録（シミュレーションが去年を再現できているかの答え合わせに使う）',li([has(d.recTime)&&`- 営業時間：${d.recTime}分`,has(d.recN)&&`- 来た人数：${d.recN}人`,has(d.recAvg)&&`- 平均待ち時間：${d.recAvg}分`,has(d.recMax)&&`- 最長の待ち時間：${d.recMax}分`,has(d.recQ)&&`- 行列の最大人数：${d.recQ}人`]));
  sec('計算のしかた',CALC[d.calc]||'');
  sec('お客さん（到着）',li([c.kankaku!==null&&`- 平均の到着間隔：営業時間 ÷ 来た人数 ＝ ${d.recTime} ÷ ${d.recN} ≒ ${c.kankaku}分`,has(d.arrConst)&&`- 到着間隔は${d.arrConst}`,DIST[d.dist]&&'- '+DIST[d.dist],'- 1人が買う量：1人1セット（1人分）。パラメータ HITORI_KAZU で変えられるようにする',c.kuru!==null&&`- 来る速さ：1分あたり約${c.kuru}人`]));
  sec('お店（サービス）',li([has(d.work)&&`- お客さんを待たせている作業（サービス）：${d.work}。この作業だけをモデルにする`,has(d.service)&&`- サービス時間：${d.service}分（一定）`,has(d.teppan)&&`- 同時に作業できる場所：鉄板${d.teppan}枚`,has(d.ikkai)&&`- 1回の作業で${d.ikkai}人分できる`,c.tsukuru!==null&&`- 作る速さ：1分あたり${c.tsukuru}人分`,has(d.startTime)&&`- 焼き始める時刻：「来た時刻」と「${d.startTime}」の大きいほう`,has(d.start)&&'- いつ焼き始めるか：'+d.start+'（パラメータ TSUKURIOKI で、もう一方のやり方にも切り替えられるようにする）','- 作り置きをしない場合：待っている人がいて、鉄板が空いていたら焼き始める','- 作り置きの場合：焼き上がったたこ焼きは「作り置き」として数え、お客さんが来たら作り置きから渡す。作り置きがあれば待ち時間は0分。お客さんが来る前の時刻に受け取ったことにはしない（受け取る時刻 ＝ 到着時刻と、そのたこ焼きが焼き上がった時刻の大きいほう）。閉店の時刻になったら焼くのをやめ、売れ残った人数分を表示する','- 誰から渡すか：来た順に渡す。1回で焼けた分のうち余った分は、次に並んでいる人に渡す',has(d.close)&&'- 受付を締め切ったあと：'+d.close+'（パラメータ UCHIKIRI で、もう一方のやり方にも切り替えられるようにする）','- 全員売る場合：閉店後も、並んでいる人が全員受け取るまで計算を続ける。行列のグラフも、最後の人が受け取るまで描く','- 打ち切る場合：閉店の時刻までに受け取れなかった人は「受け取れなかった人」として数えて人数を表示し、平均待ち時間は受け取れた人だけで計算する']));
  sec('処理の順番',d.order);
  const tr=d.trials==='other'?d.trialsOther:d.trials;
  const P=[];
  if(has(d.recTime))P.push(`EIGYO = ${d.recTime}          # 営業時間（分）`);
  if(has(d.recN))P.push(`KYAKU = ${d.recN}          # 去年来た人数（人）`);
  if(has(d.recTime)&&has(d.recN))P.push('HEIKIN_KANKAKU = EIGYO / KYAKU   # 平均の到着間隔（分）');
  if(d.dist==='prob')P.push('KAKURITSU = 1 / HEIKIN_KANKAKU    # 1分間に1人来る確率');
  P.push('HITORI_KAZU = 1      # 1人が買う量（人分）');
  if(has(d.service))P.push(`YAKI_JIKAN = ${d.service}      # サービス時間（焼き時間、分）`);
  if(has(d.ikkai))P.push(`IKKAI_KAZU = ${d.ikkai}      # 1回で焼ける人数分`);
  if(has(d.teppan))P.push(`TEPPAN = ${d.teppan}          # 鉄板の枚数`);
  if(has(d.start))P.push(`TSUKURIOKI = ${d.start.includes('作り置き')?'True':'False'}   # True：お客さんがいなくても焼き続ける（作り置き）／False：待っている人がいたら焼く`);
  if(has(d.close))P.push(`UCHIKIRI = ${d.close.includes('打ち切る')?'True':'False'}     # True：閉店の時刻で打ち切る／False：並んでいる人には全員売る`);
  if(has(tr))P.push(`SHIKOU = ${tr}          # 何回くり返して平均をとるか（試行回数）`);
  if(d.seed==='same')P.push('TANE = 1            # 乱数の種（random.seed(TANE) で毎回同じ乱数にする）');
  const KR=[has(d.recAvg)&&`平均待ち ${d.recAvg}分`,has(d.recMax)&&`最長待ち ${d.recMax}分`,has(d.recQ)&&`最大行列 ${d.recQ}人`].filter(Boolean);
  if(KR.length)P.push(`# 去年の記録（答え合わせ用）：${KR.join('、')} も変数にして先頭に書く`);
  sec('パラメータ（プログラムの先頭にこの名前でまとめて書く）',P.join('\n'));
  sec('ほかに使う変数',d.vars);
  sec('待ち時間の定義',WAIT[d.waitEnd]||'');
  sec('試行回数と乱数',li([has(tr)&&`- ${tr}回くり返して平均をとる`,d.seed==='same'&&'- 最初に random.seed(TANE) を実行し、何度実行しても同じ結果になるようにする',d.seed==='change'&&'- 乱数の種は決めない（実行するたびに結果が変わる）']));
  sec('結果として表示するもの',d.outs.map(x=>'- '+OUTS[x]).join('\n'));
  sec('値を変えて試せるようにする',isEmpty(d)?'':'パラメータ（営業時間・来た人数・焼き時間・1回で焼ける人数分・鉄板の枚数・1人が買う量・作り置きするか・締め切りで打ち切るか・試行回数・乱数の種）は、すべてプログラムの先頭の値を書き換えるだけで試せるようにする。いろいろな値を比べる処理は入れなくてよい');
  if(d.exclude.length)sec('モデルに入れない情報（プログラムには入れない）',d.exclude.join('、')+(has(d.reason)?'\n理由：'+d.reason:''));
  L.push('','【プログラムの条件】',
  '- Python 3 で書く。使ってよいモジュールは random、math、statistics、matplotlib だけ（ブラウザ上の Python で動かすため）',
  '- input() は使わない',
  '- パラメータと去年の記録の値はプログラムの最初にまとめ、日本語のコメントで「何の値か」を書く',
  '- 処理のまとまりごとに日本語のコメントを入れる。関数は使ってよいが、クラスは使わない',
  '- 結果は print で、単位をつけて日本語で表示する',
  '- お客さんが1人も来なかったときに、0で割るエラーにならないようにする',
  '- 現実にはありえない結果にならないようにする：待ち時間や時刻をマイナスにしない。お客さんが来る前にたこ焼きを受け取ったことにしない。1枚の鉄板で同時に焼けるのは1回分だけ。1人に渡すのは1回だけ。条件を変えても（鉄板を増やす、焼き時間を短くするなど）これが守られるようにする',
  '- 結果の最後に、待ち時間がマイナスの人がいないか、来た人全員がたこ焼きを受け取れたかを確認して表示する',
  '- グラフを描くときは matplotlib.pyplot を使い、グラフごとに plt.show() を書く',
  '- 高校生が読んで理解できる、わかりやすいコードにする',
  '- コードのあとに、設計のどの部分がコードのどこにあたるかを短く説明する');
  return L.join('\n');
}
function missing(d){
  return [...form.querySelectorAll('[data-req]')].filter(el=>{
    if(el.matches('input,textarea,select'))return !el.value.trim();
    return !el.querySelector('input:checked');}).map(el=>el.dataset.l);
}
function refresh(){
  const d=data();const c=calc(d);
  $('oKankaku').textContent=c.kankaku??'';$('oKuru').textContent=c.kuru??'';$('oTsukuru').textContent=c.tsukuru??'';
  const req=form.querySelectorAll('[data-req]').length;const m=missing(d);
  $('mtxt').textContent=`必須の項目 ${req-m.length} / ${req}`;$('mbar').style.width=((req-m.length)/req*100)+'%';
  const empty=isEmpty(d);
  if(!edited)$('prompt').value=empty?'':build(d);
  const el=$('missing');el.hidden=empty||!m.length;el.textContent=m.length?'まだ入力していない項目：'+m.join('、'):'';
  store.set('qs_design4',JSON.stringify(d));
}
form.addEventListener('input',()=>{edited=false;refresh()});
form.addEventListener('change',()=>{edited=false;refresh()});
$('prompt').addEventListener('input',()=>{edited=true});
function fill(d){
  HTMLFormElement.prototype.reset.call(form);
  for(const el of form.elements){if(!el.name)continue;const val=d[el.name];if(val===undefined)continue;
    if(el.type==='radio')el.checked=el.value===val;else if(el.type==='checkbox')el.checked=Array.isArray(val)&&val.includes(el.value);else el.value=val;}
  edited=false;refresh();
}
try{const s=JSON.parse(store.get('qs_design4')||'null');if(s)fill(s)}catch(e){}
const BEST={recTime:'180',recN:'121',arrConst:'不規則',work:'たこ焼きを焼く',service:'5',teppan:'1',ikkai:'3',startTime:'前の人のたこ焼きが焼き上がった時刻',waitEnd:'たこ焼きを受け取る',recAvg:'18.7',recMax:'31.3',recQ:'20',
 purpose:['去年の行列をシミュレーションで再現する','そのあと、パラメータを変えて行列を短くする方法を試す'],calc:'each',dist:'exp',start:'待っている人がいて、鉄板が空いていたら焼き始める',close:'並んでいる人には全員売る',
 trials:'200',seed:'same',outs:['cmp','spread','t30','gq','gh'],
 exclude:['価格','材料','場所・隣の店','係の人数','会計・箱・仕上げ・渡しの時間','「人が足りない」という意見'],reason:'焼き上がりまでの待ち時間に影響しないから。焼き以外の作業は焼いている間に終わり、係の手が空いていた'};
$('sample').addEventListener('click',()=>fill(BEST));
const LBL={recTime:'営業時間',recN:'来た人数',arrConst:'到着間隔は一定か',work:'お客さんを待たせている作業',service:'サービス時間（分）',teppan:'鉄板の枚数',ikkai:'1回で何人分できるか',startTime:'焼き始める時刻',waitEnd:'待ち時間（到着してから〜まで）',recAvg:'去年の平均待ち時間',recMax:'去年の最長の待ち時間',recQ:'去年の行列の最大',purpose:'① 目的',calc:'③ 計算のしかた',dist:'④ ばらつきの作り方',start:'⑤ いつ焼き始めるか',close:'⑤ 締め切ったあと',trials:'⑦ 試行回数',seed:'⑦ 乱数の種',outs:'⑦ 表示したいもの',exclude:'⑧ モデルに入れない情報'};
function txt(k,v){if(Array.isArray(v))return v.length?v.map(x=>txt(k,x)).join('、'):'（未入力）';if(v===undefined||v==='')return '（未入力）';
  const el=[...form.querySelectorAll(`input[name="${k}"]`)].find(e=>e.value===v&&(e.type==='radio'||e.type==='checkbox'));return el&&el.closest('label')?el.closest('label').textContent.trim():v}
function same(a,b){if(Array.isArray(a)||Array.isArray(b))return JSON.stringify([...(a||[])].sort())===JSON.stringify([...(b||[])].sort());return String(a??'')===String(b??'')}
const QS={recTime:['営業記録で、営業時間をもう一度確かめよう'],recN:['営業記録で、来た人数をもう一度確かめよう'],arrConst:['営業記録の到着間隔は、いつも同じだった？'],
 work:['お客さんがただ待っている、いちばん時間のかかる作業はどれ？','h_work'],service:['上で選んだ作業を「1回」行うのに何分かかる？','h_service'],
 teppan:['去年、鉄板は何枚使っていた？ 営業記録で確かめよう'],ikkai:['1回焼くと、何人に渡せる？ 1回に焼ける個数と、1人分の個数から考えよう'],
 startTime:['行列ができているとき、何を待ってから焼き始める？','h_start'],waitEnd:['お客さんが「待つのが終わった」と感じるのはいつ？','h_wait'],
 recAvg:['営業記録で、去年の平均待ち時間を確かめよう'],recMax:['営業記録で、去年の最長の待ち時間を確かめよう'],recQ:['営業記録で、去年の行列の最大人数を確かめよう'],
 purpose:['去年を再現したあと、何をしたい？ 目的は1つで足りる？'],calc:['今回知りたいのは、1人ひとりの待ち時間。それに向いている計算のしかたは？','h_calc'],
 dist:['文化祭のお客さんは、どんなふうにやってくる？','h_dist'],start:['まずは去年を再現する。去年のタコ丸は、どうやって焼いていた？','h_yaki'],
 close:['去年は、閉店の時刻に並んでいた人をどうしていた？','h_close'],trials:['1回だけの結果で、去年と比べてよい？','h_trials'],seed:['条件を変えて比べるとき、乱数が毎回変わると困ることは？','h_seed'],
 outs:['去年と比べる表やグラフが、表示されるようになっている？','h_outs'],exclude:['焼き上がりまでの待ち時間に影響しないものはどれ？ 係を増やすと、焼き上がりは早くなる？']};
function goField(k){const el=form.querySelector(`[name="${k}"]`);if(!el)return;const box=el.closest('tr')||el.closest('.opts')||el;
  box.scrollIntoView({behavior:'smooth',block:'center'});box.classList.add('flash');setTimeout(()=>box.classList.remove('flash'),2500);
  const h=QS[k]&&QS[k][1];if(h){const b=form.querySelector(`.hbtn[aria-controls="${h}"]`)||document.querySelector(`.hbtn[aria-controls="${h}"]`);if(b&&b.getAttribute('aria-expanded')!=='true')b.click()}
  setTimeout(()=>{const f=el.type==='hidden'?null:el;if(f)f.focus({preventScroll:true})},400)}
$('bestBtn').addEventListener('click',()=>{
  const cur=data();const diff=Object.keys(LBL).filter(k=>k!=='purpose'&&!same(cur[k],BEST[k]));
  $('bestDiff').innerHTML=diff.length?'<p><b>見直したほうがよい項目（'+diff.length+'個）</b>　「その項目へ」を押すと、その場所とヒントが開きます</p><ul>'+diff.map(k=>`<li><b>${LBL[k]}</b>${(cur[k]===''||cur[k]===undefined||(Array.isArray(cur[k])&&!cur[k].length))?'（まだ入力していない）':''}<button type="button" data-go="${k}">その項目へ</button><span class="q">${esc(QS[k]?QS[k][0]:'もう一度確かめよう')}</span></li>`).join('')+'</ul><p>直したら、プロンプトをコピーして<b>新しいチャット</b>で送り直そう（前のやりとりが残っていると、前のコードに引きずられることがあります）。</p>'
    :'<p>設計シートに、見直す項目は見つかりませんでした。② のエラーの説明を見て、AIのコードのどこで止まっているか確かめよう。プロンプトを<b>新しいチャット</b>で送り直すのも効果があります。</p>';
  $('bestDiff').querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>goField(b.dataset.go)));
});
$('redoClose').addEventListener('click',()=>{$('redo').hidden=true});
function esc(t){return String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
$('reset').addEventListener('click',()=>{if($('reset').dataset.c){fill({});store.set('qs_err','');$('redo').hidden=true;$('loadSample').hidden=true;$('bestDiff').innerHTML='';delete $('reset').dataset.c;$('reset').textContent='すべて消す'}else{$('reset').dataset.c=1;$('reset').textContent='もう一度押すと消えます';setTimeout(()=>{delete $('reset').dataset.c;$('reset').textContent='すべて消す'},3000)}});
async function copyText(t){try{await navigator.clipboard.writeText(t);return true}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}a.remove();return ok}}
$('copy').addEventListener('click',async()=>{if(!$('prompt').value){toast('まだ何も入力されていません');return}toast(await copyText($('prompt').value)?'コピーしました。Copilot に貼り付けよう':'コピーできませんでした。プロンプトを選択してコピーしてください')});
$('copyFollow').addEventListener('click',async()=>toast(await copyText($('followup').value)?'コピーしました。続けて貼り付けて送ろう':'コピーできませんでした'));
['openM365','openWeb','openGPT'].forEach(id=>$(id).addEventListener('click',()=>{if($('prompt').value)copyText($('prompt').value).then(ok=>toast(ok?'コピーしました。開いた画面に貼り付けよう':'コピーできませんでした'))}));
refresh();
document.addEventListener('click',e=>{const b=e.target.closest('.hbtn');if(!b)return;const h=$(b.getAttribute('aria-controls'));const o=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',o);h.hidden=!o});

/* ---------- タブ2：Python 実行環境（Pyodide を Web Worker で動かす） ---------- */
const PY='https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';

let worker=null,busy=false,readyFlag=false;
const out=$('out'),dot=$('dot'),stat=$('stat');
function setStat(cls,txt){dot.className='dot '+cls;stat.textContent=txt}
function print(s,cls){const sp=document.createElement('span');if(cls)sp.className=cls;sp.textContent=s.endsWith('\n')?s:s+'\n';out.appendChild(sp);out.scrollTop=out.scrollHeight}
function startWorker(){
  readyFlag=false;$('run').disabled=true;setStat('busy','Python を準備しています…（初回は少し時間がかかります）');
  try{worker=new Worker('py-worker.js')}catch(e){setStat('','Python を起動できませんでした。ファイルを直接開いた場合は、GitHub Pages など Web サーバー上で開いてください：'+e.message);return}
  worker.onmessage=({data:d})=>{
    if(d.t==='ready'){readyFlag=true;$('run').disabled=false;setStat('ok','準備OK（Python '+d.v.replace(/^0\./,'Pyodide 0.')+'）')}
    else if(d.t==='out')print(d.s);
    else if(d.t==='err')print(d.s,'e');
    else if(d.t==='sys')print(d.s,'s');
    else if(d.t==='error'){print(cleanErr(d.s),'e');showTip(d.s);markErr()}
    else if(d.t==='figs')d.figs.forEach((svg,i)=>{const f=document.createElement('figure');const im=new Image();im.alt='グラフ '+(i+1);im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);const c=document.createElement('figcaption');c.textContent='グラフ '+($('figs').children.length+1);f.append(im,c);$('figs').appendChild(f)});
    else if(d.t==='done'){busy=false;$('run').disabled=false;$('stop').disabled=true;setStat('ok',(d.err?'エラーで止まりました':'実行が終わりました')+'（'+(d.ms/1000).toFixed(2)+' 秒）');clearTimeout(longT)}
    else if(d.t==='fatal'){setStat('','Python を読み込めませんでした。ネットワークを確かめて、ページを読み込み直してください');print(d.s,'e')}
  };
  worker.onerror=e=>{setStat('','エラー：'+(e.message||'不明'))};
}
function cleanErr(s){const lines=s.split('\n');const i=lines.findIndex(l=>l.includes('<プログラム>'));return (i>=0?['エラーが出ました（Traceback）：'].concat(lines.slice(i)):lines).join('\n')}
const HINTS=[[/IndentationError/,'字下げ（インデント）がずれています。if や for や while の次の行は、同じ数のスペースで下げそろえよう。'],[/SyntaxError/,'書き方の間違いがあります。かっこ ( ) や : の付け忘れ、全角の文字（全角スペース・全角の記号）が混ざっていないか見てみよう。'],[/NameError/,'まだ作っていない変数や関数の名前を使っています。つづりの間違いや、使う前に値を入れているかを確かめよう。'],[/ZeroDivisionError/,'0で割り算をしています。お客さんが1人も来なかったときなど、人数が0の場合を考えよう。'],[/IndexError/,'リストの範囲の外を見ようとしています。空のリストから取り出していないか確かめよう。'],[/TypeError/,'型（数・文字列・リストなど）の組み合わせが合っていません。文字列と数を足していないか見てみよう。'],[/ModuleNotFoundError|No module named/,'この環境では使えないモジュールです。random・math・statistics・matplotlib だけで書き直すよう Copilot に頼もう。'],[/EOFError/,'input() で読む値がありません。「input() を使うプログラムのとき」の欄に値を書こう。'],[/KeyboardInterrupt/,'']];
function showTip(s){const h=HINTS.find(([r])=>r.test(s));const t=$('tip');if(h&&h[1]){t.hidden=false;t.textContent='ヒント：'+h[1]}else t.hidden=true}
function markErr(){store.set('qs_err','1');$('loadSample').hidden=false}
if(store.get('qs_err'))$('loadSample').hidden=false;
let longT;
function run(){
  if(!readyFlag||busy)return;const code=$('code').value;if(!code.trim()){toast('コードがありません');return}
  busy=true;$('run').disabled=true;$('stop').disabled=false;$('tip').hidden=true;
  out.textContent='';$('figs').innerHTML='';setStat('busy','実行中…');
  longT=setTimeout(()=>{if(busy)setStat('busy','実行中…時間がかかっています。終わらないときは「止める」を押そう（無限ループかもしれません）')},10000);
  worker.postMessage({code,stdin:$('stdin').value});
}
$('run').addEventListener('click',run);
$('stop').addEventListener('click',()=>{if(!busy)return;worker.terminate();busy=false;$('stop').disabled=true;clearTimeout(longT);print('■ 実行を止めました','s');markErr();startWorker()});
$('clearOut').addEventListener('click',()=>{out.textContent='';$('figs').innerHTML='';$('tip').hidden=true});
/* エディタ */
const code=$('code'),gut=$('gutter');
function lines(){const n=code.value.split('\n').length;let s='';for(let i=1;i<=n;i++)s+=i+'\n';gut.textContent=s;gut.scrollTop=code.scrollTop;store.set('qs_code',code.value)}
code.addEventListener('input',lines);code.addEventListener('scroll',()=>gut.scrollTop=code.scrollTop);
code.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();run();return}
  if(e.key==='Tab'){e.preventDefault();const a=code.selectionStart,b=code.selectionEnd;
    if(e.shiftKey){const ls=code.value.lastIndexOf('\n',a-1)+1;if(code.value.slice(ls,ls+4)==='    '){code.setRangeText('',ls,ls+4,'preserve');code.selectionStart=code.selectionEnd=Math.max(ls,a-4)}}
    else code.setRangeText('    ',a,b,'end');lines()}
  if(e.key==='Enter'&&!e.isComposing){const a=code.selectionStart;const ls=code.value.lastIndexOf('\n',a-1)+1;const cur=code.value.slice(ls,a);let ind=cur.match(/^ */)[0];if(/:\s*$/.test(cur))ind+='    ';e.preventDefault();code.setRangeText('\n'+ind,a,code.selectionEnd,'end');lines()}
});
$('paste').addEventListener('click',async()=>{try{const t=await navigator.clipboard.readText();if(t){code.value=t;lines();toast('貼り付けました')}}catch(e){code.focus();toast('ここをクリックして Ctrl＋V で貼り付けてください')}});
$('copyCode').addEventListener('click',async()=>toast(await copyText(code.value)?'コードをコピーしました':'コピーできませんでした'));
$('clearCode').addEventListener('click',()=>{if($('clearCode').dataset.c){code.value='';lines();delete $('clearCode').dataset.c;$('clearCode').textContent='コードを消す'}else{$('clearCode').dataset.c=1;$('clearCode').textContent='もう一度押すと消えます';setTimeout(()=>{delete $('clearCode').dataset.c;$('clearCode').textContent='コードを消す'},3000)}});
const SAMPLE=`# ============================================================
# タコ丸の行列シミュレーション（待ち行列のモデル）
# 去年の行列を再現し、パラメータを変えて行列を短くする方法を試す
# ============================================================
import random
import math
import statistics
import matplotlib.pyplot as plt

# ------------------------------------------------------------
# パラメータ（ここの値を書き換えると、条件を変えて試せる）
# ------------------------------------------------------------
EIGYO = 180                       # 営業時間（分）
KYAKU = 121                       # 去年来た人数（人）
HEIKIN_KANKAKU = EIGYO / KYAKU    # 平均の到着間隔（分）
HITORI_KAZU = 1                   # 1人が買う量（人分）
YAKI_JIKAN = 5                    # サービス時間（焼き時間、分）
IKKAI_KAZU = 3                    # 1回で焼ける人数分
TEPPAN = 1                        # 鉄板の枚数
TSUKURIOKI = False                # True：お客さんがいなくても焼き続ける（作り置き）／False：待っている人がいたら焼く
UCHIKIRI = False                  # True：閉店の時刻で打ち切る／False：並んでいる人には全員売る
SHIKOU = 200                      # 何回くり返して平均をとるか（試行回数）
TANE = 1                          # 乱数の種

# 去年の記録（答え合わせ用）
KIROKU_HEIKIN = 18.7              # 平均待ち時間（分）
KIROKU_SAICHO = 31.3              # 最長の待ち時間（分）
KIROKU_GYORETSU = 20              # 行列の最大人数（人）


# ------------------------------------------------------------
# お客さんの到着時刻を作る（指数分布の乱数）
# ------------------------------------------------------------
def tochaku_wo_tsukuru():
    tochaku = []
    jikoku = 0
    while True:
        kankaku = -HEIKIN_KANKAKU * math.log(1 - random.random())   # 到着間隔
        jikoku = jikoku + kankaku
        if jikoku >= EIGYO:          # 閉店後は受付しない
            break
        tochaku.append(jikoku)
    return tochaku


# ------------------------------------------------------------
# 1日分のシミュレーション
#   お客さん1人ずつ、到着時刻 → 焼き始める時刻 → 受け取る時刻 を計算する
# ------------------------------------------------------------
def ichinichi():
    tochaku = tochaku_wo_tsukuru()
    ninzu = len(tochaku)
    hitsuyou = ninzu * HITORI_KAZU          # 必要な人数分（全員分）

    teppan_aku = [0] * TEPPAN               # それぞれの鉄板が空く時刻
    yakiagari = []                          # 焼き上がった1人分ごとの、焼き上がり時刻（焼けた順）

    # 焼く回数を1回ずつ決めていく
    while True:
        mada = hitsuyou - len(yakiagari)     # まだ焼き始めていない人数分
        aku = min(teppan_aku)                # いちばん早く空く鉄板の時刻
        n = teppan_aku.index(aku)

        if TSUKURIOKI and aku < EIGYO:
            # 作り置き：お客さんがいなくても、鉄板が空いたらすぐ焼く
            hajime = aku
        else:
            if mada <= 0:                    # 全員分を焼き始めたら終わり
                break
            # 焼き始める時刻 ＝ 「まだ焼いていない最初の人が来た時刻」と「鉄板が空く時刻」の大きいほう
            saisho = len(yakiagari) // HITORI_KAZU
            hajime = max(tochaku[saisho], aku)

        owari = hajime + YAKI_JIKAN
        if UCHIKIRI and owari > EIGYO:       # 打ち切り：閉店までに焼き上がらない分は焼かない
            break

        teppan_aku[n] = owari
        for k in range(IKKAI_KAZU):          # 1回で IKKAI_KAZU 人分できる
            yakiagari.append(owari)
        yakiagari.sort()                     # 鉄板が複数のとき、焼き上がった順に並べる

    # 来た順に渡す（余った分は次の人へ）
    uketori = []                             # 受け取る時刻（受け取れなかった人は None）
    for i in range(ninzu):
        saigo = (i + 1) * HITORI_KAZU - 1    # この人の分の最後の1人分
        if saigo < len(yakiagari):
            # 受け取る時刻 ＝ 到着時刻 と そのたこ焼きの焼き上がり時刻 の大きいほう
            uketori.append(max(tochaku[i], yakiagari[saigo]))
        else:
            uketori.append(None)

    urenokori = max(0, len(yakiagari) - hitsuyou) if TSUKURIOKI else 0
    return tochaku, uketori, urenokori


# ------------------------------------------------------------
# 行列の人数の変化（到着で +1、受け取りで −1）
# ------------------------------------------------------------
def gyoretsu_no_henka(tochaku, uketori):
    dekigoto = []
    for t, u in zip(tochaku, uketori):
        dekigoto.append((t, 1))
        if u is not None:
            dekigoto.append((u, -1))
    dekigoto.sort(key=lambda x: (x[0], x[1]))   # 同じ時刻なら、受け取り（−1）を先に
    jikoku = [0]
    ninzu = [0]
    n = 0
    for t, d in dekigoto:
        n = n + d
        jikoku.append(t)
        ninzu.append(n)
    return jikoku, ninzu


# ------------------------------------------------------------
# シミュレーションを SHIKOU 回くり返す
# ------------------------------------------------------------
random.seed(TANE)
kekka_heikin = []       # 1日ごとの平均待ち時間
kekka_saicho = []       # 1日ごとの最長の待ち時間
kekka_gyoretsu = []     # 1日ごとの行列の最大人数
kekka_kita = []         # 1日ごとの来た人数
mainasu = 0             # 待ち時間がマイナスになった人数（確認用）
uketorenai = 0          # 受け取れなかった人数（確認用）
urenokori_goukei = 0    # 売れ残った人数分（作り置きのとき）
ichinichime = None      # 1日目の結果（表とグラフに使う）

for kai in range(SHIKOU):
    tochaku, uketori, urenokori = ichinichi()
    machi = [u - t for t, u in zip(tochaku, uketori) if u is not None]
    mainasu = mainasu + sum(1 for m in machi if m < 0)
    uketorenai = uketorenai + sum(1 for u in uketori if u is None)
    urenokori_goukei = urenokori_goukei + urenokori
    jikoku, ninzu = gyoretsu_no_henka(tochaku, uketori)

    kekka_kita.append(len(tochaku))
    if len(machi) > 0:                  # 0で割らないように
        kekka_heikin.append(statistics.mean(machi))
        kekka_saicho.append(max(machi))
    else:
        kekka_heikin.append(0)
        kekka_saicho.append(0)
    kekka_gyoretsu.append(max(ninzu))
    if kai == 0:
        ichinichime = (tochaku, uketori, jikoku, ninzu)

# ------------------------------------------------------------
# 結果1：去年の記録との比較表
# ------------------------------------------------------------
print("■ 去年の記録との比較（" + str(SHIKOU) + "回の平均）")
print("項目              シミュレーション    去年の記録")
print("来た人数          {:8.1f} 人        {:5d} 人".format(statistics.mean(kekka_kita), KYAKU))
print("平均待ち時間      {:8.1f} 分        {:5.1f} 分".format(statistics.mean(kekka_heikin), KIROKU_HEIKIN))
print("最長の待ち時間    {:8.1f} 分        {:5.1f} 分".format(statistics.mean(kekka_saicho), KIROKU_SAICHO))
print("行列の最大人数    {:8.1f} 人        {:5d} 人".format(statistics.mean(kekka_gyoretsu), KIROKU_GYORETSU))
print()

# ------------------------------------------------------------
# 結果2：結果のばらつき（下位1割〜上位1割）
# ------------------------------------------------------------
narabi = sorted(kekka_heikin)
shita = narabi[int(len(narabi) * 0.1)]
ue = narabi[int(len(narabi) * 0.9) - 1]
print("■ 1日の平均待ち時間のばらつき")
print("下位1割 {:.1f} 分 〜 上位1割 {:.1f} 分（いちばん短い日 {:.1f} 分、いちばん長い日 {:.1f} 分）".format(shita, ue, narabi[0], narabi[-1]))
print()

# ------------------------------------------------------------
# 結果3：1日目の30分ごとの表（営業記録と同じ形）
# ------------------------------------------------------------
tochaku, uketori, jikoku, ninzu = ichinichime
print("■ 1日目の30分ごとの表")
print("時間帯          並んだ人数    平均待ち時間")
for hajime in range(0, EIGYO, 30):
    machi = [u - t for t, u in zip(tochaku, uketori) if hajime <= t < hajime + 30 and u is not None]
    kita = sum(1 for t in tochaku if hajime <= t < hajime + 30)
    if len(machi) > 0:
        print("{:3d}〜{:3d}分      {:4d} 人       {:5.1f} 分".format(hajime, hajime + 30, kita, statistics.mean(machi)))
    else:
        print("{:3d}〜{:3d}分      {:4d} 人         −".format(hajime, hajime + 30, kita))
print()

# ------------------------------------------------------------
# 確認：現実にはありえない結果になっていないか
# ------------------------------------------------------------
print("■ 確認")
print("待ち時間がマイナスの人：" + str(mainasu) + " 人（0人なら正しい）")
if uketorenai == 0:
    print("来た人は全員、たこ焼きを受け取れた")
else:
    print("受け取れなかった人：合計 " + str(uketorenai) + " 人（1日あたり {:.1f} 人）".format(uketorenai / SHIKOU))
if TSUKURIOKI:
    print("売れ残り：1日あたり {:.1f} 人分".format(urenokori_goukei / SHIKOU))

# ------------------------------------------------------------
# グラフ1：1日目の行列の人数の変化
# ------------------------------------------------------------
plt.figure(figsize=(8, 4))
plt.step(jikoku, ninzu, where="post")
plt.axvline(EIGYO, color="gray", linestyle="--", label="閉店")
plt.axhline(KIROKU_GYORETSU, color="red", linestyle=":", label="去年の最大行列")
plt.xlabel("開店からの時間（分）")
plt.ylabel("行列の人数（人）")
plt.title("1日目の行列の人数の変化")
plt.legend()
plt.show()

# ------------------------------------------------------------
# グラフ2：平均待ち時間の分布（ヒストグラム）
# ------------------------------------------------------------
plt.figure(figsize=(8, 4))
plt.hist(kekka_heikin, bins=20, edgecolor="white")
plt.axvline(KIROKU_HEIKIN, color="red", linestyle="--", label="去年の記録")
plt.xlabel("1日の平均待ち時間（分）")
plt.ylabel("日数（回）")
plt.title(str(SHIKOU) + "回の平均待ち時間の分布")
plt.legend()
plt.show()
`;
$('loadSample').addEventListener('click',()=>{if(code.value.trim()&&!$('loadSample').dataset.c){$('loadSample').dataset.c=1;$('loadSample').textContent='もう一度押すと今のコードと入れ替えます';setTimeout(()=>{delete $('loadSample').dataset.c;$('loadSample').textContent='見本プログラム'},3000);return}delete $('loadSample').dataset.c;$('loadSample').textContent='見本プログラム';code.value=SAMPLE;lines();toast('見本プログラムを入れました')});
code.value=store.get('qs_code')||'';lines();
startWorker();
}
