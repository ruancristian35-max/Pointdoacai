import React, { useState, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { createRoot } from 'react-dom/client';
import { ShoppingBag, Plus, Minus, X, MapPin, Truck, Tag, IceCreamBowl, CheckCircle2 } from 'lucide-react';
import './style.css';
import acaiTradicionalImg from './acai-tradicional.webp';
import heroAcaiImg from './hero-acai.png';
import acaiEspecialImg from './acai-especial.webp';
import acaiFamiliaImg from './acai-familia.webp';
import comboCasalImg from './combo-casal.webp';
import copoTropicalImg from './copo-tropical.webp';
import milkshakeAcaiImg from './milkshake-acai.webp';

const products = [{ id: 1, image: acaiTradicionalImg, name: 'Açaí Tradicional', size: '300 ml', price: 10.9, old: 18.9, emoji: '🥣', desc: 'Açaí cremoso com banana e granola', cat: 'Açaís' }, { id: 2, image: acaiEspecialImg, name: 'Açaí Especial', size: '500 ml', price: 17.9, old: 26.9, emoji: '🍓', desc: 'Açaí com morango, leite em pó e leite condensado', cat: 'Açaís' }, { id: 3, image: acaiFamiliaImg, name: 'Açaí Família', size: '1 litro', price: 25.9, old: 39.9, emoji: '🫐', desc: 'Muito açaí para dividir com quem você ama', cat: 'Combos' }, { id: 4, image: comboCasalImg, name: 'Combo Casal', size: '2 × 500 ml', price: 20.9, old: 35.8, emoji: '💜', desc: 'Dois açaís caprichados com 2 adicionais cada', cat: 'Combos' }, { id: 5, image: copoTropicalImg, name: 'Copo Tropical', size: '400 ml', price: 7.9, old: null, emoji: '🍌', desc: 'Açaí com banana, morango e granola', cat: 'Açaís' }, { id: 6, image: milkshakeAcaiImg, name: 'Milk-shake de Açaí', size: '400 ml', price: 12.9, old: null, emoji: '🥤', desc: 'Cremoso, geladinho e irresistível', cat: 'Bebidas' }];
const extras = [['Leite em pó', 0], ['Morango', 0], ['Banana', 0], ['Nutella', 0], ['Granola', 0], ['Leite condensado', 0]];
const money = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const BLACK_FRIDAY_PRODUCTS = new Set([
  'Açaí Tradicional',
  'Açaí Especial',
  'Milk-shake de Açaí'
]);

function calcularPromocaoBlackFriday(items) {
  const subtotalCents = items.reduce(
    (sum, item) => sum + Math.round(item.price * 100) * item.qty,
    0
  );
  const eligibleUnits = [];

  items.forEach((item, index) => {
    if (!BLACK_FRIDAY_PRODUCTS.has(item.name)) return;

    for (let unitIndex = 0; unitIndex < item.qty; unitIndex++) {
      eligibleUnits.push({
        key: item.key,
        index,
        unitIndex,
        priceCents: Math.round(item.price * 100)
      });
    }
  });

  eligibleUnits.sort((a, b) =>
    a.priceCents - b.priceCents ||
    a.index - b.index ||
    a.unitIndex - b.unitIndex
  );

  const discountByKey = {};
  const discountedQtyByKey = {};

  for (const unit of eligibleUnits.slice(0, Math.floor(eligibleUnits.length / 2))) {
    discountByKey[unit.key] =
      (discountByKey[unit.key] || 0) + Math.round(unit.priceCents * 0.75);
    discountedQtyByKey[unit.key] =
      (discountedQtyByKey[unit.key] || 0) + 1;
  }

  const totalDiscountCents = Object.values(discountByKey)
    .reduce((sum, value) => sum + value, 0);

  return {
    subtotalCents,
    totalDiscountCents,
    totalCents: subtotalCents - totalDiscountCents,
    discountByKey,
    discountedQtyByKey,
    eligibleCount: eligibleUnits.length
  };
}

function AvisosPromocionais({ ocultar }) {
  const mensagens = [
    "💜 Clientes já aproveitaram nossas promoções! Aproveite também.",
    "🎉 As ofertas do Point do Açaí já conquistaram clientes!",
    "🔥 Outros clientes já escolheram nossas promoções. Confira!"
  ];

  const [indice, setIndice] = React.useState(-1);
  const [fechado, setFechado] = React.useState(false);

  React.useEffect(() => {
    if (fechado) return;

    let proximo = 0;

    const mostrar = () => {
      setIndice(proximo % mensagens.length);
      proximo++;
    };

    const inicio = setTimeout(mostrar, 8000);
    const intervalo = setInterval(mostrar, 40000);

    return () => {
      clearTimeout(inicio);
      clearInterval(intervalo);
    };
  }, [fechado]);

  React.useEffect(() => {
    if (indice < 0) return;

    const tempo = setTimeout(() => {
      setIndice(-1);
    }, 6000);

    return () => clearTimeout(tempo);
  }, [indice]);

  if (ocultar || fechado || indice < 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: "fixed",
        bottom: 20,
        left: 20,
        zIndex: 100,
        width: "min(330px, calc(100vw - 40px))",
        background: "#ffffff",
        color: "#3d1655",
        padding: "16px",
        borderRadius: 14,
        borderLeft: "5px solid #7526a3",
        boxShadow: "0 8px 28px rgba(0,0,0,0.18)",
        display: "flex",
        alignItems: "center",
        gap: 12,
        fontSize: 14,
        fontWeight: 600
      }}
    >
      <span style={{ flex: 1 }}>
        {mensagens[indice]}
      </span>

      <button
        type="button"
        aria-label="Fechar notificações"
        onClick={() => setFechado(true)}
        style={{
          border: 0,
          background: "transparent",
          fontSize: 22,
          cursor: "pointer",
          color: "#777"
        }}
      >
        ×
      </button>
    </div>
  );
}
function AvisoLojaProxima() {
  // Exibido em toda nova abertura/recarregamento da página, sem geolocalização.
  const [visivel, setVisivel] = React.useState(true);
  if (!visivel) return null;

  return (
    <div role="presentation" style={{
      position: 'fixed', inset: 0, background: 'rgba(35, 10, 50, .8)',
      zIndex: 99999, display: 'flex', alignItems: 'center',
      justifyContent: 'center', padding: 16
    }}>
      <div role="dialog" aria-modal="true" aria-labelledby="aviso-loja-titulo" style={{
        background: '#fff', borderRadius: 22, padding: 28,
        width: 'min(420px, 92vw)', textAlign: 'center',
        boxShadow: '0 20px 60px rgba(0,0,0,.22)'
      }}>
        <div aria-hidden="true" style={{ fontSize: 46 }}>📍💜</div>
        <h2 id="aviso-loja-titulo" style={{ color: '#42115e' }}>Temos uma loja próximo a você!</h2>
        <p>Bem-vindo ao Point do Açaí! Confira nosso cardápio e aproveite nossas promoções.</p>
        <p style={{ fontSize: 13, color: '#777' }}>Consulte a disponibilidade de entrega para seu endereço ao fazer o pedido.</p>
        <button type="button" autoFocus onClick={() => setVisivel(false)} style={{
          width: '100%', padding: 15, background: '#612085', color: '#fff',
          border: 'none', borderRadius: 12, cursor: 'pointer',
          fontWeight: 700, marginTop: 14
        }}>Ver cardápio</button>
      </div>
    </div>
  );
}

function App() {
    const [cat, setCat] = useState('Todos'), [cart, setCart] = useState([]), [open, setOpen] = useState(false), [checkout, setCheckout] = useState(false), [selected, setSelected] = useState(null), [chosen, setChosen] = useState([]), [qty, setQty] = useState(1), [form, setForm] = useState({ name: '', phone: '', email: '', cpf: '', address: '', delivery: 'Entrega', payment: 'Pix' }), [notice, setNotice] = useState(''), [pix, setPix] = useState(null), [pixErro, setPixErro] = useState(''), [receipt, setReceipt] = useState(null), [submitting, setSubmitting] = useState(false), [blocked, setBlocked] = useState(false), [copied, setCopied] = useState(false), requestLock = useRef(false);
    const promotion = calcularPromocaoBlackFriday(cart), total = promotion.totalCents / 100, count = cart.reduce((a, i) => a + i.qty, 0);
    function add() { const price = selected.price + chosen.reduce((a, e) => a + e[1], 0); setCart(c => [...c, { key: Date.now() + Math.random(), name: selected.name, extras: chosen.map(e => e[0]), price, qty }]); setSelected(null); setChosen([]); setQty(1); setNotice('Produto adicionado ao carrinho!'); setTimeout(() => setNotice(''), 2500); }
    function update(key, d) { setCart(c => c.map(i => i.key === key ? { ...i, qty: i.qty + d } : i).filter(i => i.qty > 0)); }
    async function order(e) {
        e.preventDefault();
        if (requestLock.current || blocked || pix || receipt)
            return;
        requestLock.current = true;
        setSubmitting(true);
        setNotice('');
        try {
            const chave = 'pointdoacai_checkout_request_id';
            let checkoutRequestId = sessionStorage.getItem(chave);
            if (!checkoutRequestId) {
                checkoutRequestId = crypto.randomUUID();
                sessionStorage.setItem(chave, checkoutRequestId);
            }
            const r = await fetch('/api/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    checkout_request_id: checkoutRequestId,
                    customer: { ...form, delivery: 'Entrega' },
                    items: cart.map(({ name, extras, qty }) => ({ name, extras, qty }))
                })
            });
            const data = await r.json();
            if (!r.ok) {
                if (r.status >= 500)
                    setBlocked(true);
                throw Error(data.error || 'Não foi possível iniciar o pedido.');
            }
            if (data.pixPayload && typeof data.pixPayload === 'string' && data.orderId) {
                setPix({
                    payload: data.pixPayload,
                    orderId: data.orderId,
                    amount: typeof data.amount === 'number' ? data.amount : total,
                    status: 'awaiting_payment'
                });
                setCopied(false);
                setPixErro('');
                setCheckout(false);
                setOpen(true);
            }
            else if (data.orderId && data.status === 'pending_payment') {
                setReceipt({ orderId: data.orderId, message: data.message || 'Pedido de teste registrado. Nenhum Pix foi gerado.' });
                setCheckout(false);
                setOpen(true);
            }
            else {
                setBlocked(true);
                throw Error('O servidor respondeu sem confirmar o pedido. Verifique o registro antes de tentar novamente.');
            }
        }
        catch (err) {
            if (err instanceof TypeError || err instanceof SyntaxError)
                setBlocked(true);
            setNotice(err.message || 'Falha no pedido. Verifique no Supabase antes de tentar novamente.');
        }
        finally {
            setSubmitting(false);
            requestLock.current = false;
        }
    }
    // Atualiza apenas a tela: o pagamento so e confirmado pela API/webhook.
    React.useEffect(() => {
        if (!pix?.orderId || ['paid', 'failed', 'cancelled', 'refunded', 'chargeback', 'in_dispute'].includes(pix.status)) {
            return;
        }

        let ativo = true;
        let consultando = false;
        const controlador = new AbortController();

        async function consultarPagamento() {
            if (!ativo || consultando) return;
            consultando = true;
            try {
                const resposta = await fetch(
                    `/api/status-pedido?id=${encodeURIComponent(pix.orderId)}`,
                    { cache: 'no-store', signal: controlador.signal }
                );
                if (!resposta.ok) throw new Error('Consulta indisponivel');
                const dados = await resposta.json();
                if (!ativo) return;
                const permitidos = [
                    'pending_payment', 'creating_payment', 'awaiting_payment',
                    'paid', 'failed', 'cancelled', 'refunded', 'chargeback', 'in_dispute'
                ];
                if (!permitidos.includes(dados.status)) {
                    throw new Error('Status desconhecido');
                }
                setPix(atual => atual?.orderId === pix.orderId
                    ? (atual.status === dados.status ? atual : { ...atual, status: dados.status })
                    : atual
                );
                setPixErro('');
            } catch (erro) {
                if (ativo && erro.name !== 'AbortError') {
                    setPixErro('Nao foi possivel verificar o pagamento agora. Aguarde; nao faca outro pedido.');
                }
            } finally {
                consultando = false;
            }
        }

        consultarPagamento();
        const intervalo = setInterval(consultarPagamento, 5000);
        return () => {
            ativo = false;
            clearInterval(intervalo);
            controlador.abort();
        };
    }, [pix?.orderId, pix?.status]);

    async function copyPix() {
        if (!pix?.payload)
            return;
        try {
            await navigator.clipboard.writeText(pix.payload);
            setCopied(true);
        }
        catch {
            setNotice('Não foi possível copiar automaticamente. Selecione o código e copie manualmente.');
        }
    }
    function novoPedido() {
        sessionStorage.removeItem("pointdoacai_checkout_request_id");
        setPix(null);
        setPixErro('');
        setReceipt(null);
        setBlocked(false);
        setCopied(false);
        setCart([]);
        setCheckout(false);
        setOpen(false);
        setNotice('');
        setForm({ name: '', phone: '', email: '', cpf: '', address: '', delivery: 'Entrega', payment: 'Pix' });
    }
return <><AvisoLojaProxima /><AvisosPromocionais ocultar={open || !!selected} /><style>{`@keyframes pointStatusPulse { 0%,100% { transform:scale(1); box-shadow:0 0 0 4px rgba(54,237,121,.15),0 0 10px rgba(54,237,121,.45); } 50% { transform:scale(1.12); box-shadow:0 0 0 8px rgba(54,237,121,.06),0 0 17px rgba(54,237,121,.7); } } .status-aberto-ponto { display:inline-block; animation:pointStatusPulse 2.6s ease-in-out infinite; } @media (prefers-reduced-motion: reduce) { .status-aberto-ponto { animation:none; } }`}</style><header><div className="nav wrap"><a className="logo" href="#inicio"><span>🍇</span><span>POINT DO <b>AÇAÍ</b><small>SEU MOMENTO MAIS GOSTOSO</small></span></a><nav><a href="#cardapio">Cardápio</a><a href="#promocoes">Promoções</a><a href="#sobre">Sobre nós</a></nav><button className="cartbtn" onClick={() => setOpen(true)}><ShoppingBag size={19}/> Meu pedido <i>{count}</i></button></div></header><main id="inicio"><section className="hero"><div className="wrap hero-grid"><div><div role="status" aria-label="Estamos abertos" style={{display:'inline-flex',alignItems:'center',gap:10,marginBottom:18,padding:'10px 16px',borderRadius:999,background:'rgba(255,255,255,.14)',border:'1px solid rgba(255,255,255,.3)',color:'#fff',fontSize:13,fontWeight:800,letterSpacing:'.08em',boxShadow:'0 6px 22px rgba(0,0,0,.12)'}}><span aria-hidden="true" className="status-aberto-ponto" style={{width:11,height:11,flexShrink:0,borderRadius:'50%',background:'#36ed79',boxShadow:'0 0 0 4px rgba(54,237,121,.18),0 0 13px rgba(54,237,121,.65)'}}/>ESTAMOS ABERTOS</div><div><span className="eyebrow">💜 O SABOR QUE CONQUISTA</span></div><h1>Seu dia fica<br />melhor com <em>açaí!</em></h1><p>O açaí mais cremoso, com seus complementos favoritos. Monte do seu jeito e aproveite cada colherada!</p><div className="hero-actions"><a className="primary" href="#cardapio">Ver cardápio <span>↗</span></a><a className="secondary" href="#promocoes">🔥 Ver promoções</a></div><div className="benefits"><span>✓ Feito com carinho</span><span>✓ Combos especiais</span><span>✓ Peça online</span></div></div><div className="hero-art"><div className="glow"></div><div className="cup" style={{fontSize: 0, display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", background: "transparent"}}><img src={heroAcaiImg} alt="Copo Point do Açaí com morangos e granola" fetchPriority="high" style={{display:"block", width:"min(100%, 390px)", maxHeight:"470px", height:"auto", objectFit:"contain", filter:"drop-shadow(0 22px 28px rgba(20,0,35,.28))", position:"relative", zIndex:2}} /></div><div className="floating top">✨ 100% sabor</div><div className="floating bottom">💜 Feito pra você!</div></div></div></section><section className="perks wrap"><div>🚀 <span><b>Pedido fácil</b><small>Direto pelo site</small></span></div><div>🥣 <span><b>Açaí cremoso</b><small>Do jeitinho que você gosta</small></span></div><div>🎁 <span><b>Ofertas especiais</b><small>Economize nos combos</small></span></div></section><section className="wrap" aria-label="Promoção Black Friday"><div style={{margin:'18px 0 8px',padding:'22px 24px',background:'linear-gradient(115deg,#17121c,#3d1556)',border:'1px solid #8e55a8',borderRadius:18,color:'#fff',display:'flex',alignItems:'center',justifyContent:'space-between',gap:14,flexWrap:'wrap',boxShadow:'0 10px 30px rgba(35,10,50,.2)'}}><div><span style={{display:'inline-block',fontSize:12,fontWeight:900,letterSpacing:'.14em',color:'#f6c96b',marginBottom:6}}>🔥 BLACK FRIDAY POINT DO AÇAÍ</span><strong style={{display:'block',fontSize:'clamp(1.2rem,3vw,1.65rem)',lineHeight:1.2}}>Compre 1 produto participante e leve o segundo com 75% OFF!</strong><span style={{display:'block',marginTop:8,fontSize:13,color:'#eadcf2'}}>Açaí Tradicional · Açaí Especial · Milk-shake de Açaí</span><small style={{display:'block',marginTop:5,color:'#d6c4e2'}}>O desconto é aplicado automaticamente ao item participante de menor valor de cada par.</small></div><a href="#cardapio" style={{display:'inline-block',padding:'12px 18px',borderRadius:11,background:'#f6c96b',color:'#271333',fontWeight:900,textDecoration:'none'}}>APROVEITAR OFERTA ↗</a></div></section><section className="wrap" aria-label="Promoção de entrega grátis"><div style={{ margin: '18px 0 8px', padding: '18px 22px', background: 'linear-gradient(110deg, #461270, #9234ad)', borderRadius: 16, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', boxShadow: '0 8px 28px rgba(70, 18, 112, 0.16)' }}><strong style={{ fontSize: '1.22rem' }}>🚚 ENTREGA GRÁTIS!</strong><span style={{ fontWeight: 600 }}>Promoção por tempo limitado · Peça seu açaí sem pagar frete</span></div></section><section className="wrap section" id="promocoes"><div className="section-head"><div><span className="kicker">OFERTAS IMPERDÍVEIS</span><h2>Promoções que dão <em>água na boca</em> 🔥</h2></div></div><div className="promo-grid"><div className="promo p1"><span>OFERTA DA CASA</span><h3>Combo Casal</h3><p>Dois açaís para compartilhar!</p><strong>{money(20.9)}</strong><button onClick={() => { setSelected(products[3]); document.getElementById('cardapio').scrollIntoView({ behavior: 'smooth' }); }}>Quero aproveitar ↗</button><span className="promo-emoji">💜</span></div><div className="promo p2"><span>MAIS PEDIDO</span><h3>Açaí Especial</h3><p>500 ml de pura felicidade</p><strong>{money(17.9)}</strong><button onClick={() => setSelected(products[1])}>Pedir agora ↗</button><span className="promo-emoji">🍓</span></div></div></section><section className="menu-section" id="cardapio"><div className="wrap section"><div className="section-head"><div><span className="kicker">ESCOLHA O SEU FAVORITO</span><h2>Nosso <em>cardápio</em> 🥣</h2><p>Sabores especiais preparados para você.</p></div></div><div className="filters">{['Todos', 'Açaís', 'Combos', 'Bebidas'].map(c => <button key={c} className={cat === c ? 'active' : ''} onClick={() => setCat(c)}>{c}</button>)}</div><div className="products">{products.filter(p => cat === 'Todos' || p.cat === cat).map(p => <article className="product" key={p.id}><div className="product-art"><img src={p.image} alt={`Foto ilustrativa de ${p.name}`} loading="lazy" decoding="async" style={{maxWidth:'90%',maxHeight:'95%',width:'auto',height:'auto',objectFit:'contain',filter:'drop-shadow(0 8px 8px rgba(61, 16, 78, 0.16))'}}/>{p.old && <b className="discount">OFERTA</b>}</div><div className="product-info"><span className="size">{p.size}</span>{BLACK_FRIDAY_PRODUCTS.has(p.name) && <span style={{display:'inline-block',marginTop:7,padding:'5px 8px',borderRadius:7,background:'#24132f',color:'#f6c96b',fontSize:10,fontWeight:900,letterSpacing:'.04em'}}>BLACK FRIDAY · 75% OFF NO 2º</span>}<h3>{p.name}</h3><p>{p.desc}</p><div className="price-line"><div>{p.old && <del>{money(p.old)}</del>}<strong>{money(p.price)}</strong></div><button aria-label={'Adicionar ' + p.name} onClick={() => setSelected(p)}><Plus /></button></div></div></article>)}</div><p className="disclaimer">* Cardápio e valores ilustrativos. Atualize os produtos e preços antes de publicar a loja.</p></div></section><section id="sobre" className="about wrap"><div><span className="kicker">SOBRE NÓS</span><h2>Uma paixão chamada <em>açaí!</em></h2><p>No Point do Açaí, cada pedido é uma oportunidade de deixar seu dia mais gostoso. Escolha seus sabores, personalize e faça seu pedido em poucos cliques.</p></div><div className="about-icon">🍇💜</div></section></main><footer><div className="wrap foot"><div className="logo"><span>🍇</span><span>POINT DO <b>AÇAÍ</b></span></div><p>Seu ponto favorito de sabor 💜</p><small>© 2026 Point do Açaí. Todos os direitos reservados.</small></div></footer>{notice && <div className="toast">{notice}</div>}{selected && <div className="overlay" onClick={() => setSelected(null)}><div className="modal" onClick={e => e.stopPropagation()}><button className="close" onClick={() => setSelected(null)}><X /></button><div className="modal-emoji" style={{padding:12}}><img src={selected.image} alt={`Foto ilustrativa de ${selected.name}`} style={{display:'block',width:'100%',height:190,objectFit:'contain',margin:'0 auto'}}/></div><h2>{selected.name}</h2><p>{selected.desc}</p>{BLACK_FRIDAY_PRODUCTS.has(selected.name) && <p style={{padding:12,borderRadius:10,background:'#f5edf9',color:'#4a1b63',fontWeight:700}}>🔥 Black Friday: adicione outro produto participante e ganhe 75% de desconto no item de menor valor. O desconto aparece automaticamente no carrinho.</p>}<h3>Personalize seu açaí</h3><div className="extra-list">{extras.map(ex => <label key={ex[0]}><input type="checkbox" checked={chosen.some(x => x[0] === ex[0])} onChange={e => setChosen(c => e.target.checked ? [...c, ex] : c.filter(x => x[0] !== ex[0]))}/>{ex[0]} <b style={{ color: '#16803c' }}>GRÁTIS</b></label>)}</div><div className="modal-bottom"><div className="counter"><button onClick={() => setQty(Math.max(1, qty - 1))}><Minus size={16}/></button>{qty}<button onClick={() => setQty(qty + 1)}><Plus size={16}/></button></div><button className="primary" onClick={add}>Adicionar {money((selected.price + chosen.reduce((a, e) => a + e[1], 0)) * qty)}</button></div></div></div>}{open && <div className="overlay" onClick={() => setOpen(false)}><aside className="drawer" onClick={e => e.stopPropagation()}><div className="drawer-head"><h2><ShoppingBag /> Meu pedido</h2><button onClick={() => { setOpen(false); setCheckout(false); }}><X /></button></div>{pix ? <div className="checkout" style={{ display: 'grid', gap: 14 }}>
            {pix.status === 'paid' ? (
                <div role="status" aria-live="polite" style={{ textAlign: 'center', display: 'grid', gap: 12 }}>
                    <CheckCircle2 size={56} color="#25834b" style={{ margin: '0 auto' }} />
                    <h3 style={{ color: '#25834b' }}>Pagamento confirmado!</h3>
                    <p><b>Pedido:</b> {pix.orderId}</p>
                    <p><b>Valor pago:</b> {money(pix.amount)}</p>
                    <p>Recebemos a confirmacao do pagamento. Seu pedido seguira para preparacao.</p>
                    <p style={{ color: '#25834b', fontWeight: 700 }}>🚚 Entrega grátis promocional incluída.</p>
                    <button type="button" className="primary wide" onClick={novoPedido}>Fazer outro pedido</button>
                </div>
            ) : ['failed', 'cancelled', 'refunded', 'chargeback', 'in_dispute'].includes(pix.status) ? (
                <div role="alert" style={{ display: 'grid', gap: 12 }}>
                    <h3>Pagamento precisa de atenção</h3>
                    <p><b>Pedido:</b> {pix.orderId}</p>
                    <p>Status: {pix.status}. Consulte a loja antes de tentar um novo pagamento.</p>
                </div>
            ) : (
                <>
                    <h3>Pagamento via Pix</h3>
                    <p><b>Pedido:</b> {pix.orderId}</p>
                    <p><b>Valor:</b> {money(pix.amount)}</p>
                    <p style={{ color: '#25834b', fontWeight: 700 }}>🚚 Entrega grátis promocional incluída.</p>
                    <div style={{ background: '#fff', padding: 16, borderRadius: 12, display: 'flex', justifyContent: 'center' }}>
                        <QRCodeSVG value={pix.payload} size={210} level="M" marginSize={2}/>
                    </div>
                    <label>Pix Copia e Cola
                        <textarea readOnly rows={4} value={pix.payload} onFocus={e => e.target.select()} style={{ width: '100%', resize: 'vertical', overflowWrap: 'anywhere' }}/>
                    </label>
                    <button className="primary wide" type="button" onClick={copyPix}>{copied ? 'Código copiado!' : 'Copiar código Pix'}</button>
                    <p role="status" aria-live="polite" style={{ fontWeight: 700 }}>⏳ Aguardando pagamento. Verificação automática a cada 5 segundos.</p>
                    {pixErro && <p role="alert" style={{ color: '#9a3412' }}>{pixErro}</p>}
                    <p className="disclaimer">Não gere outro pedido para pagar novamente. A confirmação depende da Sunize e do servidor.</p>
                </>
            )}
            </div> : receipt ? <div className="checkout" style={{ display: 'grid', gap: 12 }}>
            <h3>Pedido de teste registrado</h3>
            <p>{receipt.message}</p>
            <p><b>Número do pedido:</b> {receipt.orderId}</p><p style={{ color: '#25834b', fontWeight: 700 }}>🚚 Entrega grátis nesta promoção!</p>
            <p className="disclaimer">Nenhuma cobrança Pix foi criada. Este pedido está aguardando pagamento no Supabase e não deve ser preparado como pago.</p>
            <button type="button" className="primary wide" onClick={novoPedido}>Começar outro pedido de teste</button>
            </div> : checkout ? <form onSubmit={order} className="checkout"><h3>Finalizar pedido</h3><label>Seu nome<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Nome completo"/></label><label>WhatsApp<input required value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="(00) 00000-0000"/></label><label>E-mail<input type="email" required autoComplete="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="voce@email.com"/></label><label>CPF<input required inputMode="numeric" autoComplete="off" value={form.cpf} maxLength={14} onChange={e => setForm({ ...form, cpf: e.target.value.replace(/[^\d.-]/g, '') })} placeholder="000.000.000-00"/></label><label>Recebimento<input readOnly value="Entrega em domicílio"/></label><label>Endereço de entrega<input required value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="Rua, número, bairro e referência"/></label><p style={{ margin: '4px 0 8px', fontWeight: 700, color: '#25834b' }}>🚚 Frete GRÁTIS nesta promoção por tempo limitado!</p><label>Pagamento<input readOnly value="Pix (exclusivo)"/></label><p className="disclaimer">ENTREGA GRÁTIS por tempo limitado: a taxa de entrega é R$ 0,00. MODO DE TESTE: o Pix permanece desativado; não faça pagamentos até concluirmos os testes.</p>{blocked && <p className="disclaimer" role="alert">O resultado da última tentativa é incerto. Confira o pedido no Supabase antes de tentar novamente. Evite gerar cobranças duplicadas.</p>}<button className="primary wide" disabled={submitting || blocked || cart.length === 0} type="submit">{submitting ? 'Enviando pedido...' : `Finalizar pedido · ${money(total)}`}</button><button type="button" className="back" onClick={() => setCheckout(false)}>← Voltar ao carrinho</button></form> : <><div className="cart-items">{cart.length === 0 ? <div className="empty"><IceCreamBowl size={55}/><h3>Seu carrinho está vazio</h3><p>Que tal escolher um açaí delicioso?</p><button className="primary" onClick={() => setOpen(false)}>Ver cardápio</button></div> : cart.map(i => { const itemDiscount = promotion.discountByKey[i.key] || 0; const discountedQty = promotion.discountedQtyByKey[i.key] || 0; const itemTotal = (Math.round(i.price * 100) * i.qty - itemDiscount) / 100; return <div className="cart-item" key={i.key}><div><b>{i.name}</b><small>{i.extras.join(', ') || 'Sem adicionais'}</small>{discountedQty > 0 ? <><small style={{color:'#16803c',fontWeight:800}}>🎉 {discountedQty} unidade(s) com 75% OFF Black Friday</small><strong><del style={{color:'#888',fontWeight:400,marginRight:6}}>{money(i.price * i.qty)}</del>{money(itemTotal)}</strong></> : <strong>{money(i.price * i.qty)}</strong>}</div><div className="counter"><button onClick={() => update(i.key, -1)}><Minus size={15}/></button>{i.qty}<button onClick={() => update(i.key, 1)}><Plus size={15}/></button></div></div>})}</div>{cart.length > 0 && <div className="drawer-bottom"><div><span>Subtotal</span><b>{money(promotion.subtotalCents / 100)}</b></div>{promotion.totalDiscountCents > 0 && <div><span>Desconto Black Friday (75%)</span><b style={{color:'#16803c'}}>-{money(promotion.totalDiscountCents / 100)}</b></div>}<div><span>Total do pedido</span><b>{money(total)}</b></div>{promotion.eligibleCount % 2 === 1 && <small style={{color:'#6b3b7f',fontWeight:700}}>Adicione mais 1 produto participante para ativar outro desconto de 75%.</small>}<div><span>Taxa de entrega (promoção)</span><b style={{ color: '#25834b' }}>GRÁTIS</b></div><small>🚚 Promoção de entrega grátis por tempo limitado.</small><button className="primary wide" onClick={() => setCheckout(true)}>Finalizar pedido →</button></div>}</>}</aside></div>}</>;
}
;
createRoot(document.getElementById('root')).render(<App />);