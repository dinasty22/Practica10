const SUPABASE_URL = "https://jrnvjllhgviddcfrhfht.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpybnZqbGxoZ3ZpZGRjZnJoZmh0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ1NTQ5MTYsImV4cCI6MjA4MDEzMDkxNn0.YuxlTgVuayY9dbXaG2OjDoD1H5Zz5d2NS_TmXrFXaLc";


const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const salida = document.getElementById("salida");
function mostrar(data, error) {
  salida.textContent = JSON.stringify({ data, error }, null, 2);
}

const tbody = document.querySelector("#tabla tbody");
const idInput = document.getElementById("id");
const nombreInput = document.getElementById("nombre");
const emailInput = document.getElementById("email");
const btnGuardar = document.getElementById("btnGuardar");
const btnActualizar = document.getElementById("btnActualizar");
const btnLimpiar = document.getElementById("btnLimpiar");

async function listar() {
  const { data, error } = await supabase
    .from("Registro")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    mostrar(null, error);
    return;
  }
  mostrar(data, null);
  renderTabla(data);
}

function renderTabla(rows) {
  tbody.innerHTML = "";
  rows.forEach(r => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${r.id}</td>
      <td>${escapeHtml(r.nombre)}</td>
      <td>${escapeHtml(r.email)}</td>
      <td>
        <button class="editar" data-id="${r.id}" data-nombre="${escapeAttr(r.nombre)}" data-email="${escapeAttr(r.email)}">Editar</button>
        <button class="eliminar" data-id="${r.id}">Eliminar</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function escapeHtml(s){ return s==null? "": String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
function escapeAttr(s){ return s==null? "": String(s).replace(/"/g,'&quot;'); }

async function guardar() {
  const nombre = nombreInput.value.trim();
  const email = emailInput.value.trim();
  if(!nombre || !email){ alert("Completa nombre y email"); return; }

  const { data, error } = await supabase
    .from("Registro")
    .insert([{ nombre, email }]);

  mostrar(data, error);
  if(!error){ limpiar(); listar(); }
}

tbody.addEventListener("click", (e) => {
  if (e.target.classList.contains("editar")) {
    const id = e.target.dataset.id;
    const nombre = e.target.dataset.nombre;
    const email = e.target.dataset.email;
    idInput.value = id;
    nombreInput.value = nombre;
    emailInput.value = email;
  }
  if (e.target.classList.contains("eliminar")) {
    const id = e.target.dataset.id;
    if(confirm("¿Borrar registro "+id+"?")) borrar(id);
  }
});

async function actualizar() {
  const id = idInput.value;
  if(!id){ alert("Selecciona un registro para actualizar (Editar)"); return; }
  const nombre = nombreInput.value.trim();
  const email = emailInput.value.trim();
  const { data, error } = await supabase
    .from("Registro")
    .update({ nombre, email })
    .eq("id", id);

  mostrar(data, error);
  if(!error){ limpiar(); listar(); }
}

async function borrar(id) {
  const { data, error } = await supabase
    .from("Registro")
    .delete()
    .eq("id", id);

  mostrar(data, error);
  if(!error){ listar(); }
}

function limpiar() {
  idInput.value = "";
  nombreInput.value = "";
  emailInput.value = "";
}

btnGuardar.addEventListener("click", guardar);
btnActualizar.addEventListener("click", actualizar);
btnLimpiar.addEventListener("click", limpiar);

listar();
