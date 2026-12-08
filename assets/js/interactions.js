/* Extractive portfolio Q&A. Rank short passages by inverse document frequency,
   then use the previous subject for questions about its dates, tools or results. */
(() => {
  const el = id => document.getElementById(id);
  const panel = el('portfolio-chat');
  const launcher = el('chat-launch');
  const input = el('chat-question');
  const log = el('chat-log');
  const words = {
    en: ['Portfolio guide','What would you like to know?','Ask about Rifky’s work, studies or projects. Answers come from this portfolio.','What did Rifky build at Toyota?','Which projects use computer vision?','What is his academic background?','Ask a question…','Send','Close','That detail is not in the portfolio. You can ask Rifky directly by email.','Contact Rifky'],
    id: ['Panduan portofolio','Mau tahu apa tentang Rifky?','Tanyakan pengalaman, pendidikan, atau proyeknya. Jawaban diambil dari isi portofolio ini.','Apa yang Rifky buat di Toyota?','Proyek mana yang memakai computer vision?','Apa latar belakang pendidikannya?','Tulis pertanyaan…','Kirim','Tutup','Informasi itu belum tercantum di portofolio. Anda bisa menanyakannya langsung kepada Rifky lewat email.','Hubungi Rifky'],
    ja: ['ポートフォリオ案内','何を知りたいですか？','職歴、学歴、プロジェクトについて、このサイトの情報から回答します。','トヨタで何を開発しましたか？','画像認識を使ったプロジェクトは？','大学で何を学んでいますか？','質問を入力…','送信','閉じる','その情報は掲載されていません。メールでRifkyにお問い合わせください。','連絡先']
  };
  const uiLang = () => words[document.documentElement.lang] ? document.documentElement.lang : 'en';
  const stop = new Set(('what whats which who when where why how is are was were did does do has have his her he they it this that there tell me about for with a an at of in the to and can you please rifky setiawan apa apakah yang siapa gimana bagaimana pernah saja aja itu ini dia nya sih dari ke di dan ada untuk saya kamu dong tentang berapa mana jelaskan sebutkan tolong').split(' '));
  function tokens(value) {
    const normalized = value.toLowerCase().normalize('NFKC');
    const latin = normalized.match(/[a-z0-9+#.]+/g) || [];
    const asian = normalized.match(/[ぁ-んァ-ン一-龯]+/g) || [];
    return new Set([...latin.map(w => w.replace(/^\.+|\.+$/g,'').replace(/([a-z]{3,})nya$/,'$1')).filter(w => w && !stop.has(w)), ...asian.flatMap(w => w.length < 2 ? [w] : Array.from({length:w.length-1},(_,i)=>w.slice(i,i+2)))]);
  }
  function read(node,lang) {
    if (!node) return '';
    if (node.dataset?.[lang]) return node.dataset[lang].replace(/<[^>]+>/g,'');
    if (node.nodeType === Node.TEXT_NODE) return node.textContent.trim();
    return Array.from(node.childNodes,n => read(n,lang)).filter(Boolean).join(' ').replace(/\s+/g,' ').trim();
  }
  function record(title, answer, keywords, source, extra={}) {
    return {title,answer,source,...extra,keys:tokens(title+' '+keywords),body:tokens(answer)};
  }
  function corpus(lang) {
    const T = (en,id,ja) => ({en,id,ja}[lang]);
    const docs = [];
    const add = (...args) => docs.push(record(...args));
    const title = (id) => read(document.querySelector('#'+id+' h2'),lang);
    const jobs = Array.from(document.querySelectorAll('.timeline-card'));
    const projects = Array.from(document.querySelectorAll('.project-card'));
    const leaders = Array.from(document.querySelectorAll('.leadership-card'));
    add('Rifky Setiawan', read(document.querySelector('.hero-subtitle'),lang), 'profile profil perkenalan ringkasan introduce background bio siapa dirimu yourself overview 自己紹介', '#about',{key:'profile'});
    jobs.forEach((c,i) => {
      const company = read(c.querySelector('.company-badge'),lang);
      const role = read(c.querySelector('h3'),lang);
      const date = read(c.querySelector('.role-meta'),lang);
      const points = Array.from(c.querySelectorAll('li'),x=>read(x,lang));
      const tools = Array.from(c.querySelectorAll('.tech-pill'),x=>x.textContent).join(', ');
      const aliases = ['toyota tmmin pabrik otomotif manufacturing sekarang current latest sekarang terbaru saat ini トヨタ','science tokyo japan jepang graph graf riset penelitian research 東京','komdigi kementerian ministry indonesia bahasa corpus korpus','idx bei bursa saham pasar stock exchange finance market','pertamina energi bbm batam energy'][i];
      c.id = 'work-'+i;
      add(company,role+' · '+date+'\n'+points.join(' '),aliases,'#'+c.id,{key:'work'+i,group:'job',date,tools,results:points.join(' '),short:company+' — '+role});
    });
    projects.forEach((c,i) => {
      const name = read(c.querySelector('h3'),lang);
      const tools = Array.from(c.querySelectorAll('.tech-pill'),x=>x.textContent).join(', ');
      const desc = read(c.querySelector('.project-desc'),lang);
      const aliases = ['safety hate ujaran kebencian emosi multitask tweet nlp','dialog dialogsum summarization ringkasan merangkum flan nlp','audio suara ucapan speech sentiment analisis sentimen mfcc','car mobil kendaraan vehicle computer vision visi komputer deteksi yolo 画像認識','lesion lesi kulit gambar image computer vision visi komputer klasifikasi glcm lbp 画像認識'][i];
      c.id = 'study-'+i;
      add(name,desc,aliases+' '+tools,'#'+c.id,{key:'project'+i,group:'project',tools,results:desc,short:name});
    });
    const degree = T('Rifky studies computer science at Universitas Gadjah Mada in Yogyakarta. He started in 2023. His GPA is 3.59/4.00.','Rifky menempuh S1 Ilmu Komputer di Universitas Gadjah Mada, Yogyakarta, sejak 2023. IPK-nya 3,59 dari 4,00.','2023年からジョグジャカルタのガジャマダ大学で計算機科学を専攻しています。GPAは3.59/4.00です。');
    add(title('education'),degree,'gpa ipk ipknya nilai latar belakang pendidikan kuliah kampus jurusan gelar academic background education university degree major school study undergraduate studi ugm 学歴 大学 専攻 成績','#education',{key:'education'});
    add(T('Certification','Sertifikasi','資格'),'Google Advanced Data Analytics Professional Certificate · 2026','certification certificate certified sertifikat sertifikasi google kualifikasi 資格','#education');
    add(T('Honors and awards','Penghargaan','受賞歴'),Array.from(document.querySelectorAll('#education li'),li=>read(li,lang)).join('\n'),'honors awards achievements prestasi juara penghargaan kompetisi lomba gemastik gelar rasa semifinal 受賞','#education');
    const skillsets = Array.from(document.querySelectorAll('.skill-category-card'),c=>Array.from(c.querySelectorAll('.tech-pill'),x=>x.textContent).join(', '));
    add(title('skills'),skillsets.join('\n'),'skills skill keahlian kemampuan stack teknologi tools pemrograman programming database frameworks software kuasai dikuasai スキル','#skills',{key:'skills'});
    add(T('Languages','Bahasa','語学'),T('Indonesian (native), English (DET 120), and conversational Japanese.','Bahasa Indonesia (bahasa ibu), bahasa Inggris (DET 120), dan bahasa Jepang untuk percakapan.','インドネシア語（母語）、英語（DET 120）、日本語（日常会話）です。'),'language languages spoken bahasa asing inggris japanese english det 語学','#skills');
    leaders.forEach((c,i)=>{
      c.id='lead-'+i;
      add(read(c.querySelector('h3'),lang),Array.from(c.querySelectorAll('p'),x=>read(x,lang)).join('\n'),read(c,lang),'#'+c.id,{group:'lead',short:read(c.querySelector('h3'),lang)});
    });
    for (const [group,key,heading,keys] of [
      ['job','experience',title('experience'),'experience pengalaman internship magang kerja karier companies perusahaan organisasi pernah bekerja work history 職歴'],
      ['project','projects',title('projects'),'projects project proyek projek portfolio karya daftar notebook studi kasus プロジェクト'],
      ['lead','leadership',title('leadership'),'leadership organisasi kepemimpinan memimpin organisasi organisasi kemahasiswaan リーダーシップ']]) {
      add(heading,docs.filter(x=>x.group===group).map(x=>'• '+x.short).join('\n'),keys,'#'+key,{key});
    }
    const email = document.querySelector('#about a[href^="mailto:"]').href.slice(7);
    add(T('Contact','Kontak','連絡先'),email,'contact kontak hubungi email surel reach alamat email 連絡','#contact');
    for(const label of ['GitHub','LinkedIn']){
      const a=document.querySelector('#about a[aria-label="'+label+'"]');
      add(label,a.href,label.toLowerCase(),a.href);
    }
    add('CV',T('Download the latest CV here.','Unduh CV terbaru Rifky melalui tautan ini.','こちらから最新の履歴書をダウンロードできます。'),'cv resume download unduh curriculum vitae 履歴書','assets/documents/Rifky_Setiawan_CV.pdf');
    return docs;
  }
  let previous = null;
  const indexes = new Map();
  function answer(question,lang) {
    if (!indexes.has(lang)) indexes.set(lang,corpus(lang));
    const docs = indexes.get(lang);
    const q = question.toLowerCase();
    const query = tokens(q);
    const contextual = docs.find(d=>d.key && d.key===previous);
    const asksTools = /tools?|stack|teknologi|pakai apa|alat|技術/.test(q);
    const asksDate = /kapan|berapa lama|when|dates?|periode|期間/.test(q);
    const asksResult = /hasil|result|outcome|impact|dampak|成果/.test(q);
    const ranked = docs.map(d=>{
      let score=0;
      for(const token of query){
        const freq=docs.filter(k=>k.keys.has(token)||k.body.has(token)).length;
        const weight=Math.log(1+docs.length/(1+freq));
        score+=weight*(d.keys.has(token)?4:d.body.has(token)?1:0);
      }
      return {d,score};
    }).sort((a,b)=>b.score-a.score);
    const explicit = ranked.filter(({d})=>d.group==='job' && d.title.toLowerCase().split(/\W+/).some(w=>w.length>2 && query.has(w) && !['indonesia','institute','ministry','motor','science','digital','affairs','communications'].includes(w)));
    let selected=explicit.length ? explicit[0].d : ranked[0].d;
    if (!explicit.length && contextual && (asksDate||asksTools||asksResult) && !ranked.some(({d,score})=>d.group && score>7)) selected=contextual;
    else if (!explicit.length && ranked[0].score < 2.7) {
      if (/^(siapa (itu )?rifky|who is rifky|tell me about rifky|自己紹介)/i.test(question)) selected=docs[0];
      else return null;
    }
    if (/computer vision|visi komputer|画像認識/i.test(q) && /project|proye?k|projek|プロジェクト/.test(q)) {
      const rows=docs.filter(d=>['project3','project4'].includes(d.key));
      previous=null;
      return {text:rows.map(d=>'• '+d.title).join('\n'),sources:rows};
    }
    const sources=explicit.length>1 ? explicit.slice(0,2).map(x=>x.d) : [selected];
    previous=selected.key;
    const text=sources.map(d=>(asksDate && d.date) || (asksTools && d.tools) || (asksResult && d.results) || d.answer).join('\n\n');
    return {text,sources};
  }
  function open(value) {
    panel.hidden=!value;
    launcher.setAttribute('aria-expanded',String(value));
    (value?input:launcher).focus({preventScroll:true});
  }
  launcher.addEventListener('click',()=>open(panel.hidden));
  el('chat-close').addEventListener('click',()=>open(false));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)open(false);});
  function renderChrome() {
    const t=words[uiLang()];
    el('chat-subtitle').textContent=t[0];
    el('chat-welcome').textContent=t[1];
    el('chat-invite').textContent=t[2];
    input.placeholder=t[6];
    input.setAttribute('aria-label',t[6]);
    el('chat-send').setAttribute('aria-label',t[7]);
    el('chat-close').setAttribute('aria-label',t[8]);
    el('chat-suggestions').replaceChildren(...t.slice(3,6).map(q=>{
      const button=document.createElement('button');button.type='button';button.textContent=q;
      button.addEventListener('click',()=>{input.value=q;el('chat-form').requestSubmit();});
      return button;
    }));
  }
  function bubble(text,user) {
    const node=document.createElement('div');node.className='chat-msg '+(user?'user':'assistant');
    node.textContent=text;log.append(node);return node;
  }
  el('chat-form').addEventListener('submit',e=>{
    e.preventDefault();
    const q=input.value.trim();if(!q)return;
    const lang=/[ぁ-んァ-ン一-龯]/.test(q)?'ja':/\b(apa|siapa|berapa|gimana|bagaimana|yang|kapan|mana|kuliah|ipk|pengalaman|kerja|proyek|pendidikan|hasilnya|pakai|keahlian|sertifikasi|alamat|hubungi)\b/i.test(q)?'id':uiLang();
    const t=words[lang];
    el('chat-intro').hidden=true;input.value='';bubble(q,true);
    const found=answer(q,lang);
    const reply=bubble(found?.text||t[9],false);
    const links=found?.sources||[{title:t[10],source:'#contact'}];
    reply.append(document.createElement('br'));
    for(const d of links){
      const a=document.createElement('a');a.href=d.source;if(d.source==='assets/documents/Rifky_Setiawan_CV.pdf') a.download='Rifky_Setiawan_CV.pdf';a.textContent=d.title+' ↗';
      if(d.source.startsWith('#'))a.addEventListener('click',()=>open(false));
      reply.append(a);
    }
    while(log.querySelectorAll('.chat-msg').length>32)log.querySelector('.chat-msg').remove();
    log.scrollTop=log.scrollHeight;
    input.focus({preventScroll:true});
  });
  new MutationObserver(renderChrome).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  renderChrome();
})();
