(function(){
  "use strict";
  const $ = id => document.getElementById(id);
  const html = document.documentElement;
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = (key,value) => { try { localStorage.setItem(key,value); } catch {} };
  let english = read("lang") === "en";
  const t = (pt,en) => english ? en : pt;
  const templates = [
    [["project",0],["src",1],["chapters",2],["bibliography",2],["images",2],["data",2],["docs",1],["references",1],["presentations",1],["notes",1],["drafts",1],["final",1]],
    [["project",0],["assets",1],["images",2],["vectors",2],["fonts",2],["mockups",1],["branding",1],["ui-designs",1],["exports",1],["presentations",1],["references",1]],
    [["project",0],["app",1],["Models",2],["Controllers",2],["Middleware",2],["resources",1],["views",2],["css",2],["js",2],["routes",1],["database",1],["migrations",2],["seeders",2],["public",1],["storage",1],["tests",1],["config",1],["vendor",1]],
    [["project",0],["src",1],["components",2],["hooks",2],["context",2],["pages",2],["utils",2],["assets",2],["styles",2],["public",1],["tests",1],["config",1],["build",1],["node_modules",1]],
    [["project",0],["documents",1],["spreadsheets",1],["presentations",1],["reports",1],["templates",1],["archive",1],["inbox",1],["drafts",1],["final",1]],
    [["project",0],["src",1],["components",2],["pages",2],["styles",2],["scripts",2],["assets",1],["images",2],["fonts",2],["public",1],["tests",1],["docs",1],["config",1]]
  ];
  const names = [["Académico","Academic"],["Design","Design"],["Laravel","Laravel"],["React","React"],["Escritório","Office"],["Web","Web"]];
  const uses = [
    ["Dá um lugar aos capítulos, à bibliografia e à apresentação de cada trabalho.","Keep chapters, references and presentations together for each assignment."],
    ["Separa os recursos, as propostas e as exportações de cada cliente.","Keep assets, mockups and exports separate for every client."],
    ["Prepara as pastas para controladores, vistas e migrações de um projecto Laravel.","Set up folders for controllers, views and migrations in a Laravel project."],
    ["Começa com uma estrutura para componentes, páginas e testes em React.","Start with folders for React components, pages and tests."],
    ["Separa relatórios, folhas de cálculo e apresentações por projecto.","Keep reports, spreadsheets and presentations separate in each project."],
    ["Prepara uma estrutura para páginas, estilos, imagens e scripts.","Set up a structure for pages, styles, images and scripts."]
  ];
  const svg = (path,fill="none") => `<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="${fill}" aria-hidden="true"><path d="${path}"/></svg>`;
  const folder = svg("M2 6Q2 4 4 4H9L12 7H20Q22 7 22 9V18Q22 20 20 20H4Q2 20 2 18Z");
  let selected = 1;
  const fields = [...document.querySelectorAll("[data-en]")].map(node => [node,node.textContent]);
  const root = $("root");
  const originalDescription = document.querySelector('meta[name="description"]').content;

  function row(label,level) {
    const node = document.createElement("div");
    node.className = "tree-row";
    node.dataset.level = level;
    node.innerHTML = folder;
    const text = document.createElement("span");
    text.textContent = label;
    node.append(text);
    return node;
  }

  function validate() {
    const name = root.value.trim();
    const bad = !name || name.length > 64 || name !== root.value || /[<>:"/\\|?*\x00-\x1f]|[.]$/.test(name) ||
      /^(?:con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\.|$)/i.test(name);
    const msg = bad ? t("Usa um nome de pasta válido no Windows, sem espaços nas extremidades.","Use a valid Windows folder name without leading or trailing spaces.") : "";
    root.setCustomValidity(msg);
    $("issue").textContent = msg;
    $("tree").firstElementChild.lastElementChild.textContent = name || "…";
  }

  function showModel(i) {
    selected = i;
    const paths = templates[i];
    [...$("choices").children].forEach((btn,n) => btn.setAttribute("aria-pressed",String(n===i)));
    $("model").textContent = t(...names[i]);
    $("use").textContent = t(...uses[i]);
    $("tree").replaceChildren(...paths.map(([name,level])=>row(name,level)));
    $("tree").scrollTop = 0;
    $("count").textContent = paths.length + t(" pastas"," folders");
    validate();
  }

  // ZIP with directory records only. No access to the visitor's file system.
  function makeZip(tree, name) {
    const files = [], central = [], stack = [];
    let offset = 0, indexSize = 0;
    const encoder = new TextEncoder();
    const u16 = n => [n & 255, (n >>> 8) & 255];
    const u32 = n => [...u16(n), ...u16(n >>> 16)];
    for (const [part,level] of tree) {
      stack.length = level;
      stack.push(level ? part : name);
      const path = encoder.encode(stack.join("/") + "/");
      // Version 2.0, UTF-8, stored, 1980-01-01, zero CRC and sizes.
      const fields = [...u16(20), ...u16(0x800), ...u16(0), ...u16(0), ...u16(33),
        ...u32(0), ...u32(0), ...u32(0), ...u16(path.length), ...u16(0)];
      const header = Uint8Array.from([...u32(0x04034b50), ...fields]);
      const entry = Uint8Array.from([...u32(0x02014b50), ...u16(20), ...fields,
        ...u16(0), ...u16(0), ...u16(0), ...u32(16), ...u32(offset)]);
      files.push(header,path);
      central.push(entry,path);
      offset += header.length + path.length;
      indexSize += entry.length + path.length;
    }
    const end = Uint8Array.from([...u32(0x06054b50), ...u32(0), ...u16(tree.length),
      ...u16(tree.length), ...u32(indexSize), ...u32(offset), ...u16(0)]);
    return new Blob([...files,...central,end],{type:"application/zip"});
  }
  root.oninput = validate;
  $("custom").onsubmit = event => {
    event.preventDefault();
    validate();
    if (!root.reportValidity()) return;
    const link = document.createElement("a");
    const url = URL.createObjectURL(makeZip(templates[selected],root.value));
    link.href = url;
    link.download = root.value + ".zip";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  };

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let auto = !reduced.matches;
  const diagram = document.querySelector(".diagram");
  function motion() {
    diagram.classList.toggle("motion",auto);
    $("play").innerHTML = auto ? svg("M8 4V20M16 4V20") : svg("M5 3L21 12L5 21Z","currentColor");
    $("play").ariaLabel = $("play").title = auto ? t("Pausar animação","Pause animation") : t("Reproduzir animação","Play animation");
  }
  $("play").onclick = () => { auto = !auto; motion(); };
  reduced.addEventListener("change",()=>{auto = !reduced.matches;motion();});
  new IntersectionObserver(([entry]) => {
    diagram.classList.toggle("offscreen",!entry.isIntersecting);
  }).observe(diagram);

  function theme(){
    const light = html.dataset.theme === "light";
    $("theme").innerHTML = light ? svg("M20 14A9 9 0 0 1 10 3A9 9 0 1 0 20 14Z") :
      svg("M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2V4M12 20V22M2 12H4M20 12H22M5 5l1 1M18 18l1 1M5 19l1-1M18 6l1-1");
    $("theme").ariaLabel = $("theme").title = light ? t("Tema escuro","Dark theme") : t("Tema claro","Light theme");
    document.querySelector('meta[name="theme-color"]').content = light ? "#f7fffc" : "#021714";
  }
  $("theme").onclick = () => {
    html.dataset.theme = html.dataset.theme === "light" ? "dark" : "light";
    save("theme",html.dataset.theme);
    theme();
  };

  const screens = [...document.querySelectorAll("#scene > *")];
  [...$("steps").children].forEach((button,i)=>{
    button.onclick = () => {
      [...$("steps").children].forEach((b,n)=>b.setAttribute("aria-pressed",String(i===n)));
      screens.forEach((screen,n)=>screen.hidden = i!==n);
    };
  });
  const viewer = $("viewer");
  document.querySelectorAll(".shot").forEach(button=>{
    button.onclick = () => {
      const img = button.querySelector("img");
      viewer.querySelector("img").src = img.src;
      viewer.querySelector("img").alt = img.alt;
      viewer.showModal();
    };
  });
  viewer.onclick = e=>{ if(e.target.tagName!=="IMG") viewer.close(); };

  const menu = $("menu"), nav = $("nav");
  function setOpen(open){
    menu.setAttribute("aria-expanded",String(open));
    nav.classList.toggle("open",open);
    if(open) nav.querySelector("a").focus();
  }
  menu.onclick = ()=>setOpen(!nav.classList.contains("open"));
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape" && nav.classList.contains("open")){setOpen(false);menu.focus();}
  });
  document.addEventListener("click",e=>{if(!menu.contains(e.target)) setOpen(false);});
  document.querySelector("header").addEventListener("focusout",e=>{
    if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
  });

  function translate() {
    html.lang = t("pt-MZ","en");
    document.title = t("FOLDER X — Modelos de pastas para Windows","FOLDER X — Folder templates for Windows");
    document.querySelector('meta[name="description"]').content = t(originalDescription,"Build reusable folder and subfolder templates for new projects. Free for Windows 10 and 11.");
    fields.forEach(([node,pt])=>node.textContent=t(pt,node.dataset.en));
    $("lang").textContent = t("EN","PT");
    $("lang").ariaLabel = t("Switch to English","Mudar para português");
    $("choices").ariaLabel = t("Modelos","Templates");
    $("close").ariaLabel = viewer.ariaLabel = t("Fechar imagem","Close image");
    document.querySelectorAll(".shot img").forEach((img,n)=>{
      img.alt = t(...[["Modelos do Folder X","Folder X templates"],["Estrutura de pastas","Folder structure"],["Outras ferramentas","Other tools"]][n]);
    });
    $("choices").replaceChildren(...names.map((pair,i)=>{
      const button = document.createElement("button");
      button.innerHTML = folder + t(...pair) + '<b aria-hidden="true">↗</b>';
      button.onclick = () => showModel(i);
      return button;
    }));
    if(["Projecto A","Project A"].includes(root.value))root.value = t("Projecto A","Project A");
    document.querySelector(".copies").replaceChildren(...["A","B"].map(letter=>{
      const copy=document.createElement("div");
      copy.append(row(t("Projecto ","Project ")+letter,0),row("src",1),row("components",2),row("assets",2),row("public",1));
      return copy;
    }));
    showModel(selected);
    theme();
    motion();
  }
  $("lang").onclick = () => { english = !english; save("lang",t("pt","en"));translate(); };
  translate();
})();
