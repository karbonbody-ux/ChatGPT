"use client";

import { useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Menu, X, Play, Plus, Check, MoveUpRight } from "lucide-react";

const projects = [
  { n: "01", name: "Сканди", area: "118 м²", rooms: "3 спальни", price: "от 8,9 млн ₽", img: "photo-1600585154340-be6161a56a0c", tag: "СЕМЕЙНЫЙ ДОМ" },
  { n: "02", name: "Терра", area: "146 м²", rooms: "4 спальни", price: "от 10,8 млн ₽", img: "photo-1600607687939-ce8a6c25118c", tag: "БЕСТСЕЛЛЕР" },
  { n: "03", name: "Норд", area: "92 м²", rooms: "2 спальни", price: "от 7,4 млн ₽", img: "photo-1600566753086-00f18fb6b3ea", tag: "КОМПАКТНЫЙ" },
];
const photo = (id: string, w = 1400) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=85`;

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [area, setArea] = useState("120");
  const [finish, setFinish] = useState("Тёплый контур");
  const [sent, setSent] = useState(false);
  const estimate = Math.round(Number(area || 0) * (finish === "Под ключ" ? 112000 : finish === "White box" ? 85000 : 68000));
  const closeMenu = () => setMenuOpen(false);
  return <main>
    <header className="header">
      <a className="brand" href="#" aria-label="KARBON BODY — главная"><span className="brand-mark">K<span>.</span></span><span className="brand-name">KARBON <b>BODY</b><small>АРХИТЕКТУРА ДЛЯ ЖИЗНИ</small></span></a>
      <nav className={menuOpen ? "nav nav-open" : "nav"}>
        <a href="#projects" onClick={closeMenu}>Проекты</a><a href="#approach" onClick={closeMenu}>Технология</a><a href="#works" onClick={closeMenu}>Портфолио</a><a href="#process" onClick={closeMenu}>Как работаем</a>
        <a className="nav-mobile-cta" href="#contact" onClick={closeMenu}>Обсудить проект <ArrowUpRight size={16}/></a>
      </nav>
      <a className="header-phone" href="tel:+78005553535">+7 800 555-35-35</a>
      <a className="header-cta" href="#contact">Обсудить проект <ArrowUpRight size={15}/></a>
      <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}>{menuOpen ? <X/> : <Menu/>}</button>
    </header>

    <section className="hero" id="top">
      <div className="hero-media" />
      <div className="hero-shade" />
      <div className="hero-content wrap">
        <div className="eyebrow light"><span className="eyebrow-line"/> СОВРЕМЕННОЕ КАРКАСНОЕ СТРОИТЕЛЬСТВО</div>
        <h1>ДОМ, В КОТОРОМ<br/><em>ПРОДУМАНО</em> ВСЁ.</h1>
        <div className="hero-bottom"><p>Создаём пространства для жизни.<br/>От архитектурной идеи до ключей в ваших руках.</p><a className="button button-light" href="#projects">Выбрать проект <ArrowUpRight size={17}/></a></div>
      </div>
      <div className="hero-meta"><span>01 / 04 — АРХИТЕКТУРА</span><span>УЛЬЯНОВСК · МОСКВА · ОБЛАСТЬ</span><a href="#intro">ЛИСТАЙТЕ ВНИЗ <ArrowDown size={13}/></a></div>
      <div className="hero-sound"><span className="sound-bars"><i/><i/><i/><i/></span> SOUND ON / OFF</div>
    </section>

    <section className="intro section-pad" id="intro"><div className="wrap intro-grid"><div className="eyebrow"><span className="eyebrow-line"/> ФИЛОСОФИЯ KARBON BODY</div><div><h2>Не просто построить дом.<br/><span>Создать место,</span><br/>куда хочется возвращаться.</h2><div className="intro-copy"><p>Мы соединяем точность инженерных решений, честные материалы и архитектуру вне времени. Чтобы каждый квадратный метр работал на качество вашей жизни.</p><a className="text-link" href="#approach">Наш подход <ArrowUpRight size={16}/></a></div></div></div></section>

    <section className="stats"><div className="wrap stats-grid"><div><strong>10<span>+</span></strong><p>лет опыта в строительстве</p></div><div><strong>80<span>+</span></strong><p>реализованных проектов</p></div><div><strong>15</strong><p>лет гарантии на работы*</p></div><div className="stats-note">КАЧЕСТВО, КОТОРОЕ<br/>НЕ НУЖНО ОБЪЯСНЯТЬ.</div></div></section>

    <section className="projects section-pad" id="projects"><div className="wrap"><div className="section-head"><div><div className="eyebrow"><span className="eyebrow-line"/> КОЛЛЕКЦИЯ ДОМОВ</div><h2>Архитектура<br/><span>вашего будущего.</span></h2></div><a className="text-link" href="#contact">Все проекты <ArrowUpRight size={16}/></a></div><div className="project-grid">{projects.map(p => <article className="project-card" key={p.n}><a className="project-image" href="#contact" style={{ backgroundImage: `url(${photo(p.img, 1000)})` }}><span className="project-tag">{p.tag}</span><span className="project-arrow"><ArrowUpRight/></span></a><div className="project-info"><div><span className="project-number">{p.n} / K-B</span><h3>{p.name}</h3><p>{p.area} <i/> {p.rooms}</p></div><div className="project-price">{p.price}</div></div></article>)}</div><p className="disclaimer">*Показатели, названия проектов и цены на этой демонстрационной версии — примеры. Перед публикацией замените их на подтверждённые данные компании.</p></div></section>

    <section className="approach" id="approach"><div className="approach-image"/><div className="approach-panel"><div className="eyebrow light"><span className="eyebrow-line"/> ИНЖЕНЕРИЯ И МАТЕРИАЛЫ</div><h2>Технология,<br/><em>которой</em><br/>можно доверять.</h2><p>Продуманная конструкция, точная геометрия и контроль на каждом этапе. Мы открыто показываем, из чего и как создаётся ваш дом.</p><a className="button button-outline" href="#process">Изучить технологию <ArrowUpRight size={17}/></a><div className="approach-index">02 <span>/ 04</span></div></div></section>

    <section className="craft section-pad"><div className="wrap craft-grid"><div><div className="eyebrow"><span className="eyebrow-line"/> НАШ ПРИНЦИП</div><h2>Красота —<br/>в <span>точности.</span></h2><p className="craft-lead">Настоящее качество видно не только на фасаде. Оно начинается внутри конструкции.</p><a className="text-link" href="#contact">Обсудить строительство <ArrowUpRight size={16}/></a></div><div className="craft-visual"><div className="craft-photo"/><div className="craft-caption"><span>ДЕТАЛИ ИМЕЮТ ЗНАЧЕНИЕ</span><span>01 — 04</span></div></div></div></section>

    <section className="works section-pad" id="works"><div className="wrap"><div className="section-head"><div><div className="eyebrow light"><span className="eyebrow-line"/> РЕАЛИЗОВАННЫЕ ПРОЕКТЫ</div><h2>Построено.<br/><span>Проверено жизнью.</span></h2></div><p className="works-intro">Каждый дом — своя история. Показываем реальные объекты, детали и путь от проекта до готового пространства.</p></div><div className="works-grid"><div className="work-large" style={{backgroundImage:`url(${photo("photo-1600585154526-990dced4db0d")})`}}><span>01 / ЧАСТНЫЙ ДОМ</span><b>Современная классика</b></div><div className="work-small" style={{backgroundImage:`url(${photo("photo-1600607687920-4e2a09cf159d")})`}}><span>02 / ИНТЕРЬЕР</span></div><div className="work-small second" style={{backgroundImage:`url(${photo("photo-1600566753190-17f0baa2a6c3")})`}}><span>03 / ДЕТАЛИ</span></div></div></div></section>

    <section className="process section-pad" id="process"><div className="wrap"><div className="eyebrow"><span className="eyebrow-line"/> ПОНЯТНЫЙ ПУТЬ К ВАШЕМУ ДОМУ</div><div className="process-head"><h2>От идеи<br/><span>до новоселья.</span></h2><p>Прозрачный процесс, понятные решения и один ответственный партнёр на всём пути.</p></div><div className="steps">{["Знакомство и задача","Проектирование","Подготовка и смета","Строительство","Приёмка и ключи"].map((s,i)=><div className="step" key={s}><span>0{i+1}</span><h3>{s}</h3><ArrowUpRight size={18}/></div>)}</div></div></section>

    <section className="calculator section-pad"><div className="wrap calc-grid"><div><div className="eyebrow light"><span className="eyebrow-line"/> ПЕРВЫЙ ОРИЕНТИР</div><h2>Узнайте<br/><span>порядок стоимости.</span></h2><p>Настройте параметры и получите предварительный ориентир. Точная смета формируется после обсуждения проекта.</p></div><div className="calc-card"><label>Площадь дома, м² <strong>{area} м²</strong></label><input type="range" min="60" max="250" step="5" value={area} onChange={e=>setArea(e.target.value)}/><div className="range-labels"><span>60 м²</span><span>250 м²</span></div><label className="finish-label">Комплектация</label><div className="finish-options">{["Тёплый контур","White box","Под ключ"].map(x=><button key={x} className={finish===x?"finish active":"finish"} onClick={()=>setFinish(x)}>{x}</button>)}</div><div className="estimate"><span>ПРЕДВАРИТЕЛЬНЫЙ ОРИЕНТИР</span><strong>{estimate.toLocaleString("ru-RU")} ₽</strong><small>Не является публичной офертой или коммерческим предложением.</small></div><a className="button button-light full" href="#contact">Получить точный расчёт <ArrowUpRight size={17}/></a></div></div></section>

    <section className="contact section-pad" id="contact"><div className="wrap contact-grid"><div><div className="eyebrow"><span className="eyebrow-line"/> СЛЕДУЮЩИЙ ШАГ</div><h2>Давайте создадим<br/><span>ваш дом.</span></h2><p>Расскажите, каким вы его представляете. Обсудим задачу и подскажем, с чего начать.</p><a className="contact-phone" href="tel:+78005553535">+7 800 555-35-35 <ArrowUpRight size={20}/></a></div><form className="contact-form" onSubmit={e=>{e.preventDefault();setSent(true)}}><label>Как к вам обращаться<input required placeholder="Ваше имя"/></label><label>Телефон<input required type="tel" placeholder="+7 (___) ___-__-__"/></label><label>Коротко о проекте<textarea rows={3} placeholder="Площадь, участок, пожелания..."/></label><button className="button button-dark full" type="submit">{sent?"Заявка подготовлена":"Обсудить проект"} <ArrowUpRight size={17}/></button><small>{sent?"Демонстрация: подключите CRM или почтовый сервис для отправки заявки.":"Нажимая кнопку, вы соглашаетесь на обработку персональных данных."}</small></form></div></section>

    <footer className="footer"><div className="wrap footer-top"><a className="brand brand-footer" href="#top"><span className="brand-mark">K<span>.</span></span><span className="brand-name">KARBON <b>BODY</b><small>АРХИТЕКТУРА ДЛЯ ЖИЗНИ</small></span></a><span>ДОМА, В КОТОРЫХ ПРОДУМАНО ВСЁ.</span><a href="#top" className="back-top">НАВЕРХ <ArrowUpRight size={15}/></a></div><div className="wrap footer-bottom"><span>© 2026 KARBON BODY</span><span>УЛЬЯНОВСК · МОСКВА · ПОДМОСКОВЬЕ</span><span>ПОЛИТИКА КОНФИДЕНЦИАЛЬНОСТИ</span></div></footer>
  </main>;
}
