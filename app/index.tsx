<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>SDA Church Hymnal Song</title>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<style>
body{background:#000;color:#fff;font-family:Arial;padding:16px;margin:0}
h1{color:#d4af37;text-align:center;margin:0;font-size:28px}
.sub{color:#c9a86a;text-align:center;letter-spacing:3px;font-size:12px;margin-bottom:15px}
input{width:100%;box-sizing:border-box;background:#1a1a1a;color:#fff;border:1px solid #d4af37;border-radius:12px;padding:12px;margin-bottom:12px}
.row{display:flex;gap:10px}
button{flex:1;border:1px solid #d4af37;background:#000;color:#d4af37;padding:12px;border-radius:12px;font-weight:bold}
button.active{background:#d4af37;color:#000}
h2{color:#d4af37}
.card{background:#1a1a1a;padding:14px;border-radius:12px;margin-bottom:10px;cursor:pointer}
.card b{font-size:18px;color:#fff}
.card p{color:#c9a86a;margin:4px 0 0}
.admin{color:#666;text-align:center;padding:20px}
</style>
</head>
<body>
<h1>📖 SDA CHURCH<br>HYMNAL SONG</h1>
<div class="sub">BLACK & GOLD EDITION</div>

<!-- SEARCH - PWEDE NA NUMBER! -->
<input id="search" placeholder="Search hymn number, title or lyrics... ex: 6" oninput="render()">

<div class="row">
<button id="btnAll" class="active" onclick="showFav=false;render()">ALL HYMNS</button>
<button id="btnFav" onclick="showFav=true;render()">♡ FAVORITES</button>
</div>

<h2>HYMN COLLECTION</h2>
<div id="list"></div>
<div class="admin">ADMIN ACCESS</div>

<script>
// !!! IMPORTANTE: ILISI NI SA IMONG DAAN NGA URL UG KEY !!!
const SUPABASE_URL = "https://xlchqhhltaylyktiaypa.supabase.co";
const SUPABASE_KEY = "sb_publishable_ud7EgW48Ksl2Bb6LS5JilA_kRmPsn7W";
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let hymns = [];
let showFav = false;

async function load(){
  const { data } = await supabaseClient.from('hymns').select('*').order('number', {ascending:true});
  hymns = data || [];
  render();
}

function render(){
  const q = document.getElementById('search').value.toLowerCase().trim();
  document.getElementById('btnAll').className = !showFav ? 'active' : '';
  document.getElementById('btnFav').className = showFav ? 'active' : '';

  let filtered = hymns.filter(h => {
    if(!q) return true;
    return (h.title||'').toLowerCase().includes(q) ||
           (h.lyrics||'').toLowerCase().includes(q) ||
           String(h.number||'').includes(q);
  });

  document.getElementById('list').innerHTML = filtered.map(h => `
    <div class="card" onclick="alert('#${h.number} - ${h.title}\\n\\n${h.lyrics}')">
      <b>#${h.number} - ${h.title}</b>
      <p>${(h.lyrics||'').substring(0,60)}...</p>
    </div>
  `).join('') || '<p>Walay nakita.</p>';
}
load();
</script>
</body>
</html>
