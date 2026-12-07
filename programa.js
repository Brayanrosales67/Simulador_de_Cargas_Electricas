// Constante de Coulomb
const K = 8.99e9;

// Arreglos globales
let cargas = [];
let puntos = [];
let miGrafica = null;
let ultimosDatosFuerza = null;
let graficaActiva = false;

// ==========================================
// FORMATEO EN POTENCIAS DE 10
// ==========================================
function formatearPotencia10(valor, decimales = 4) {
    if (!Number.isFinite(valor)) return "0";
    if (valor === 0) return (0).toFixed(decimales);

    const [mantisa, exponenteStr] = valor.toExponential(decimales).split("e");
    const exponente = Number(exponenteStr);

    if (exponente === 0) {
        return mantisa;
    }

    return `${mantisa} &times; 10<sup>${exponente}</sup>`;
}

// ==========================================
// GESTIÓN DE TEMA CLARO / OSCURO
// ==========================================
function aplicarTema(tema) {
    document.documentElement.setAttribute("data-tema", tema);
    localStorage.setItem("temaSimulador", tema);

    const btnTema = document.getElementById("btnTema");
    if (btnTema) {
        btnTema.textContent = tema === "oscuro" ? "☀️ Modo claro" : "🌙 Modo oscuro";
    }

    if (graficaActiva) {
        graficar(ultimosDatosFuerza);
    }
}

function alternarTema() {
    const actual = document.documentElement.getAttribute("data-tema");
    aplicarTema(actual === "oscuro" ? "claro" : "oscuro");
}

// ==========================================
// FORMULARIO DINÁMICO (1D / 2D)
// ==========================================
function obtenerDimension() {
    const seleccionado = document.querySelector('input[name="espacios"]:checked');
    return seleccionado ? Number(seleccionado.value) : 1;
}

function inicializarFormulario() {
    const dimension = obtenerDimension();
    const minCargas = dimension === 1 ? 2 : 3;
    const minPuntos = 3;

    const filasCargas = document.getElementById("filasCargas");
    const filasPuntos = document.getElementById("filasPuntos");

    filasCargas.innerHTML = "";
    filasPuntos.innerHTML = "";
    document.getElementById("fuerzaResultados").innerHTML =
        '<p class="placeholder-resultado">Selecciona una carga y presiona "Calcular fuerza".</p>';
    document.getElementById("resultados").innerHTML =
        '<p class="placeholder-resultado">Completa los puntos y presiona "Calcular campo".</p>';

    document.getElementById("avisoCargas").textContent =
        `Modo ${dimension}D: ingresa al menos ${minCargas} cargas obligatorias.`;

    for (let i = 0; i < minCargas; i++) {
        agregarFilaCarga(true);
    }

    for (let i = 0; i < minPuntos; i++) {
        agregarFilaPunto(true);
    }

    if (miGrafica != null) {
        miGrafica.destroy();
        miGrafica = null;
    }
    graficaActiva = false;
    ultimosDatosFuerza = null;

    sincronizarDatos();
}

function agregarFilaCarga(esObligatoria = false) {
    const dimension = obtenerDimension();
    const filasCargas = document.getElementById("filasCargas");
    const indice = filasCargas.children.length + 1;

    const fila = document.createElement("div");
    fila.className = "fila-carga";

    const etiqueta = document.createElement("strong");
    etiqueta.textContent = esObligatoria ? `Carga ${indice} (obligatoria)` : `Carga ${indice}`;

    const inputQ = document.createElement("input");
    inputQ.type = "number";
    inputQ.step = "any";
    inputQ.placeholder = "Valor q";
    inputQ.className = "carga-q";
    inputQ.addEventListener("input", sincronizarDatos);

    const selectUnidad = document.createElement("select");
    selectUnidad.className = "carga-unidad";
    selectUnidad.innerHTML = `
        <option value="1">C</option>
        <option value="1e-3">mC</option>
        <option value="1e-6" selected>µC</option>
        <option value="1e-9">nC</option>
        <option value="1e-12">pC</option>
        <option value="1e-15">fC</option>
    `;
    selectUnidad.addEventListener("change", sincronizarDatos);

    const inputX = document.createElement("input");
    inputX.type = "number";
    inputX.step = "any";
    inputX.placeholder = "X (m)";
    inputX.className = "carga-x";
    inputX.addEventListener("input", sincronizarDatos);

    fila.appendChild(etiqueta);
    fila.appendChild(inputQ);
    fila.appendChild(selectUnidad);
    fila.appendChild(inputX);

    if (dimension === 2) {
        const inputY = document.createElement("input");
        inputY.type = "number";
        inputY.step = "any";
        inputY.placeholder = "Y (m)";
        inputY.className = "carga-y";
        inputY.addEventListener("input", sincronizarDatos);
        fila.appendChild(inputY);
    }

    if (!esObligatoria) {
        const btnEliminar = document.createElement("button");
        btnEliminar.type = "button";
        btnEliminar.className = "btn-quitar";
        btnEliminar.textContent = "✕";
        btnEliminar.title = "Eliminar carga";
        btnEliminar.onclick = () => {
            fila.remove();
            renumerarFilas();
            sincronizarDatos();
        };
        fila.appendChild(btnEliminar);
    }

    filasCargas.appendChild(fila);
    sincronizarDatos();
}

function agregarFilaPunto(esObligatoria = false) {
    const dimension = obtenerDimension();
    const filasPuntos = document.getElementById("filasPuntos");
    const indice = filasPuntos.children.length + 1;

    const fila = document.createElement("div");
    fila.className = "fila-punto";

    const etiqueta = document.createElement("strong");
    etiqueta.textContent = esObligatoria ? `Punto ${indice} (obligatorio)` : `Punto ${indice}`;

    const inputX = document.createElement("input");
    inputX.type = "number";
    inputX.step = "any";
    inputX.placeholder = "X (m)";
    inputX.className = "punto-x";
    inputX.addEventListener("input", sincronizarDatos);

    fila.appendChild(etiqueta);
    fila.appendChild(inputX);

    if (dimension === 2) {
        const inputY = document.createElement("input");
        inputY.type = "number";
        inputY.step = "any";
        inputY.placeholder = "Y (m)";
        inputY.className = "punto-y";
        inputY.addEventListener("input", sincronizarDatos);
        fila.appendChild(inputY);
    }

    if (!esObligatoria) {
        const btnEliminar = document.createElement("button");
        btnEliminar.type = "button";
        btnEliminar.className = "btn-quitar";
        btnEliminar.textContent = "✕";
        btnEliminar.title = "Eliminar punto";
        btnEliminar.onclick = () => {
            fila.remove();
            renumerarFilas();
            sincronizarDatos();
        };
        fila.appendChild(btnEliminar);
    }

    filasPuntos.appendChild(fila);
    sincronizarDatos();
}

function renumerarFilas() {
    const dimension = obtenerDimension();
    const minCargas = dimension === 1 ? 2 : 3;

    document.querySelectorAll(".fila-carga").forEach((fila, idx) => {
        fila.querySelector("strong").textContent =
            idx < minCargas ? `Carga ${idx + 1} (obligatoria)` : `Carga ${idx + 1}`;
    });

    document.querySelectorAll(".fila-punto").forEach((fila, idx) => {
        fila.querySelector("strong").textContent =
            idx < 3 ? `Punto ${idx + 1} (obligatorio)` : `Punto ${idx + 1}`;
    });
}

function sincronizarDatos() {
    const dimension = obtenerDimension();
    const minCargas = dimension === 1 ? 2 : 3;

    cargas = [];
    document.querySelectorAll(".fila-carga").forEach(fila => {
        const valQ = fila.querySelector(".carga-q").value;
        const valX = fila.querySelector(".carga-x").value;
        const inputY = fila.querySelector(".carga-y");
        const valY = inputY ? inputY.value : "0";

        if (valQ !== "" && valX !== "" && (dimension === 1 || valY !== "")) {
            const valor = Number(valQ);
            const select = fila.querySelector(".carga-unidad");
            const factor = Number(select.value);
            const simbolo = select.options[select.selectedIndex].text;

            const posicion = dimension === 1
                ? [Number(valX)]
                : [Number(valX), Number(valY)];

            cargas.push({
                q: valor * factor,
                posicion: posicion,
                etiquetaOriginal: `${valor} ${simbolo}`
            });
        }
    });

    puntos = [];
    document.querySelectorAll(".fila-punto").forEach(fila => {
        const valX = fila.querySelector(".punto-x").value;
        const inputY = fila.querySelector(".punto-y");
        const valY = inputY ? inputY.value : "0";

        if (valX !== "" && (dimension === 1 || valY !== "")) {
            const posicion = dimension === 1
                ? [Number(valX)]
                : [Number(valX), Number(valY)];
            puntos.push(posicion);
        }
    });

    actualizarSelectorCargas();

    document.getElementById("btnCalcularFuerza").disabled = cargas.length < minCargas;
    document.getElementById("btnCalcularCampo").disabled = !(cargas.length >= 1 && puntos.length >= 3);
}

function actualizarSelectorCargas() {
    const selector = document.getElementById("cargaElegida");
    const seleccionPrevia = selector.value;

    selector.innerHTML = '<option value="">Selecciona una carga</option>';

    for (let i = 0; i < cargas.length; i++) {
        const opcion = document.createElement("option");
        opcion.value = i;
        opcion.textContent = `Carga ${i + 1} (${cargas[i].etiquetaOriginal})`;
        selector.appendChild(opcion);
    }

    if (seleccionPrevia !== "" && Number(seleccionPrevia) < cargas.length) {
        selector.value = seleccionPrevia;
    }
}

// ==========================================
// CÁLCULOS DE FUERZA Y CAMPO ELÉCTRICO
// ==========================================
function calcularFuerza() {
    const seleccion = document.getElementById("cargaElegida").value;
    const resultados = document.getElementById("fuerzaResultados");
    const dimension = obtenerDimension();

    if (dimension === 1 && cargas.length < 2) {
        alert("Necesitas al menos dos cargas.");
        return;
    }

    if (dimension === 2 && cargas.length < 3) {
        alert("Necesitas al menos tres cargas.");
        return;
    }

    if (seleccion === "") {
        alert("Selecciona una carga.");
        return;
    }

    const indice = Number(seleccion);
    const cargaElegida = cargas[indice];

    if (!cargaElegida) {
        alert("Selecciona una carga válida.");
        return;
    }

    resultados.innerHTML = "";

    let FxTotal = 0;
    let FyTotal = 0;
    let individuales = [];

    const titulo = document.createElement("p");
    titulo.innerHTML = `<strong>Fuerzas sobre la carga ${indice + 1} (${cargaElegida.etiquetaOriginal})</strong>`;
    resultados.appendChild(titulo);

    for (let i = 0; i < cargas.length; i++) {
        if (i === indice) continue;

        const dx = cargaElegida.posicion[0] - cargas[i].posicion[0];
        const dy = dimension === 2 ? cargaElegida.posicion[1] - cargas[i].posicion[1] : 0;
        const r2 = dx * dx + dy * dy;

        if (r2 === 0) {
            alert("Dos cargas tienen la misma posición.");
            resultados.innerHTML = "";
            return;
        }

        const r = Math.sqrt(r2);
        const Fx = K * cargaElegida.q * cargas[i].q * dx / (r2 * r);
        const Fy = K * cargaElegida.q * cargas[i].q * dy / (r2 * r);

        FxTotal += Fx;
        FyTotal += Fy;

        const magnitud = Math.sqrt(Fx * Fx + Fy * Fy);
        const interaccion = (cargaElegida.q * cargas[i].q > 0) ? "Repulsión" :
                            (cargaElegida.q * cargas[i].q < 0) ? "Atracción" : "Nula";

        individuales.push({ origen: i, Fx, Fy, magnitud, interaccion });

        const texto = document.createElement("p");

        if (dimension === 1) {
            let sentido = "Cero";
            if (Fx > 0) sentido = "Derecha (+X)";
            if (Fx < 0) sentido = "Izquierda (-X)";

            texto.innerHTML =
                `<strong>Fuerza de la carga ${i + 1} (${interaccion})</strong>` +
                `<br>Distancia = ${formatearPotencia10(r)} m` +
                `<br>Fuerza = ${formatearPotencia10(Fx)} N` +
                `<br>Sentido = ${sentido}`;
        } else {
            texto.innerHTML =
                `<strong>Fuerza de la carga ${i + 1} (${interaccion})</strong>` +
                `<br>Distancia = ${formatearPotencia10(r)} m` +
                `<br>Fx = ${formatearPotencia10(Fx)} N` +
                `<br>Fy = ${formatearPotencia10(Fy)} N` +
                `<br>Magnitud = ${formatearPotencia10(magnitud)} N`;
        }

        resultados.appendChild(texto);
    }

    const fuerzaNeta = Math.sqrt(FxTotal * FxTotal + FyTotal * FyTotal);
    const textoFinal = document.createElement("p");

    if (dimension === 1) {
        let sentido = "Fuerza neta igual a cero";
        if (FxTotal > 0) sentido = "Hacia la derecha (+X)";
        else if (FxTotal < 0) sentido = "Hacia la izquierda (-X)";

        textoFinal.innerHTML =
            `<strong>FUERZA NETA</strong>` +
            `<br>F = ${formatearPotencia10(FxTotal)} N` +
            `<br>Sentido: ${sentido}`;
    } else {
        const direccion = Math.atan2(FyTotal, FxTotal) * 180 / Math.PI;
        textoFinal.innerHTML =
            `<strong>FUERZA NETA</strong>` +
            `<br>Fx = ${formatearPotencia10(FxTotal)} N` +
            `<br>Fy = ${formatearPotencia10(FyTotal)} N` +
            `<br>Magnitud = ${formatearPotencia10(fuerzaNeta)} N` +
            `<br>Dirección = ${direccion.toFixed(2)}°`;
    }

    resultados.appendChild(textoFinal);

    ultimosDatosFuerza = {
        indice,
        FxTotal,
        FyTotal,
        fuerzaNeta,
        individuales
    };
    graficar(ultimosDatosFuerza);
}

function calcular() {
    const dimension = obtenerDimension();
    const resultados = document.getElementById("resultados");

    if (cargas.length === 0 || puntos.length < 3) {
        alert("Debes ingresar al menos una carga y tres puntos.");
        return;
    }

    // Verificar que no haya dos cargas en exactamente la misma posición
    for (let a = 0; a < cargas.length; a++) {
        for (let b = a + 1; b < cargas.length; b++) {
            const dxC = cargas[a].posicion[0] - cargas[b].posicion[0];
            const dyC = dimension === 2 ? cargas[a].posicion[1] - cargas[b].posicion[1] : 0;
            if (dxC * dxC + dyC * dyC === 0) {
                alert("Dos cargas tienen la misma posición. Corrígelas antes de calcular.");
                return;
            }
        }
    }

    resultados.innerHTML = "";

    for (let i = 0; i < puntos.length; i++) {
        let Ex = 0;
        let Ey = 0;

        for (let j = 0; j < cargas.length; j++) {
            const dx = puntos[i][0] - cargas[j].posicion[0];
            const dy = dimension === 2 ? puntos[i][1] - cargas[j].posicion[1] : 0;
            const r2 = dx * dx + dy * dy;

            if (r2 === 0) {
                alert("Un punto coincide con la posición de una carga.");
                resultados.innerHTML = "";
                return;
            }

            const r = Math.sqrt(r2);
            const E = K * cargas[j].q / r2;

            Ex += E * dx / r;
            if (dimension === 2) {
                Ey += E * dy / r;
            }
        }

        const magnitud = Math.sqrt(Ex * Ex + Ey * Ey);
        const texto = document.createElement("p");

        if (dimension === 1) {
            let sentido = "Campo igual a cero";
            if (Ex > 0) sentido = "Hacia la derecha (+X)";
            if (Ex < 0) sentido = "Hacia la izquierda (-X)";

            texto.innerHTML =
                `<strong>Punto ${i + 1}</strong>` +
                `<br>Campo eléctrico = ${formatearPotencia10(Ex)} N/C` +
                `<br>Sentido = ${sentido}`;
        } else {
            texto.innerHTML =
                `<strong>Punto ${i + 1}</strong>` +
                `<br>Ex = ${formatearPotencia10(Ex)} N/C` +
                `<br>Ey = ${formatearPotencia10(Ey)} N/C` +
                `<br>Magnitud = ${formatearPotencia10(magnitud)} N/C`;
        }

        resultados.appendChild(texto);
    }

    // Conservar los vectores de fuerza en la gráfica si ya se habían calculado
    if (ultimosDatosFuerza && ultimosDatosFuerza.indice < cargas.length) {
        graficar(ultimosDatosFuerza);
    } else {
        ultimosDatosFuerza = null;
        graficar();
    }
}

// ==========================================
// GRÁFICA Y VECTORES CON FLECHA
// ==========================================
function crearVectorConFlecha(x0, y0, x1, y1, color, etiqueta, grosor = 2, punteado = []) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const largo = Math.hypot(dx, dy);

    if (largo === 0) return [];

    const angulo = Math.atan2(dy, dx);
    const tamPunta = Math.min(largo * 0.25, 0.25);
    const abertura = Math.PI / 6;

    const ala1X = x1 - tamPunta * Math.cos(angulo - abertura);
    const ala1Y = y1 - tamPunta * Math.sin(angulo - abertura);

    const ala2X = x1 - tamPunta * Math.cos(angulo + abertura);
    const ala2Y = y1 - tamPunta * Math.sin(angulo + abertura);

    return [
        {
            label: etiqueta,
            data: [{ x: x0, y: y0 }, { x: x1, y: y1 }],
            showLine: true,
            borderColor: color,
            borderWidth: grosor,
            borderDash: punteado,
            pointRadius: 0
        },
        {
            label: "_punta_" + etiqueta,
            data: [
                { x: ala1X, y: ala1Y },
                { x: x1, y: y1 },
                { x: ala2X, y: ala2Y }
            ],
            showLine: true,
            borderColor: color,
            borderWidth: grosor,
            pointRadius: 0
        }
    ];
}

function graficar(datosFuerza = null) {
    const dimension = obtenerDimension();

    if (typeof Chart === "undefined") {
        alert("No se pudo cargar Chart.js. Revisa tu conexión a Internet.");
        return;
    }

    if (miGrafica != null) {
        miGrafica.destroy();
    }

    graficaActiva = true;
    const ctx = document.getElementById("miGrafica");

    const esOscuro = document.documentElement.getAttribute("data-tema") === "oscuro";
    const colorTexto = esOscuro ? "#cbd5e1" : "#334155";
    const colorCuadricula = esOscuro ? "rgba(148, 163, 184, 0.15)" : "rgba(15, 23, 42, 0.08)";

    if (dimension === 1) {
        const datosCampo = [];
        const datosCargasPos = [];
        const datosCargasNeg = [];
        const datosPuntos = [];
        const vectores1D = [];

        const todasLasX = [
            ...cargas.map(c => c.posicion[0]),
            ...puntos.map(p => p[0])
        ];
        const minX = Math.floor(Math.min(...todasLasX)) - 2;
        const maxX = Math.ceil(Math.max(...todasLasX)) + 2;
        const paso = (maxX - minX) / 200;

        for (let x = minX; x <= maxX; x += paso) {
            let E = 0;
            let coincide = false;

            for (let i = 0; i < cargas.length; i++) {
                const distancia = x - cargas[i].posicion[0];
                if (Math.abs(distancia) < paso * 0.8) {
                    coincide = true;
                    break;
                }
                E += K * cargas[i].q * distancia / Math.pow(Math.abs(distancia), 3);
            }

            datosCampo.push(coincide ? { x: x, y: null } : { x: x, y: E });
        }

        cargas.forEach(c => {
            const p = { x: c.posicion[0], y: 0 };
            if (c.q >= 0) datosCargasPos.push(p);
            else datosCargasNeg.push(p);
        });

        puntos.forEach(p => datosPuntos.push({ x: p[0], y: 0 }));

        if (datosFuerza) {
            const xOrigen = cargas[datosFuerza.indice].posicion[0];
            const anchoRango = maxX - minX;
            const maxF = Math.max(
                Math.abs(datosFuerza.FxTotal),
                ...datosFuerza.individuales.map(f => Math.abs(f.Fx))
            );
            const escala1D = maxF > 0 ? (anchoRango * 0.16) / maxF : 0;

            // Fuerzas individuales en 1D (atracción/repulsión)
            datosFuerza.individuales.forEach(f => {
                if (f.Fx !== 0) {
                    vectores1D.push(
                        ...crearVectorConFlecha(
                            xOrigen, 0,
                            xOrigen + f.Fx * escala1D, 0,
                            "#a855f7",
                            `F de q${f.origen + 1} (${f.interaccion})`,
                            2,
                            [5, 5]
                        )
                    );
                }
            });

            // Fuerza neta en 1D
            if (datosFuerza.FxTotal !== 0) {
                vectores1D.push(
                    ...crearVectorConFlecha(
                        xOrigen, 0,
                        xOrigen + datosFuerza.FxTotal * escala1D, 0,
                        "#f97316",
                        `Fuerza Neta (${datosFuerza.FxTotal > 0 ? "+X" : "-X"})`,
                        3
                    )
                );
            }
        }

        miGrafica = new Chart(ctx, {
            type: "scatter",
            data: {
                datasets: [
                    {
                        label: "Campo eléctrico E(x) (N/C)",
                        data: datosCampo,
                        showLine: true,
                        borderColor: "#3b82f6",
                        borderWidth: 2,
                        pointRadius: 0
                    },
                    {
                        label: "Cargas positivas (+)",
                        data: datosCargasPos,
                        backgroundColor: "#ef4444",
                        pointRadius: 7,
                        pointStyle: "circle"
                    },
                    {
                        label: "Cargas negativas (-)",
                        data: datosCargasNeg,
                        backgroundColor: "#38bdf8",
                        pointRadius: 7,
                        pointStyle: "triangle"
                    },
                    {
                        label: "Puntos evaluados",
                        data: datosPuntos,
                        backgroundColor: "#10b981",
                        pointRadius: 5
                    },
                    ...vectores1D
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: colorTexto,
                            filter: item => !item.text.startsWith("_punta_")
                        }
                    }
                },
                scales: {
                    x: {
                        type: "linear",
                        min: minX,
                        max: maxX,
                        ticks: { color: colorTexto },
                        grid: { color: colorCuadricula },
                        title: { display: true, text: "Posición X (m)", color: colorTexto }
                    },
                    y: {
                        ticks: { color: colorTexto },
                        grid: { color: colorCuadricula },
                        title: { display: true, text: "Campo eléctrico (N/C)", color: colorTexto }
                    }
                }
            }
        });

    } else {
        const datosPositivas = [];
        const datosNegativas = [];
        const datosPuntos = [];
        const datasetsVectores = [];

        for (let i = 0; i < cargas.length; i++) {
            const dato = { x: cargas[i].posicion[0], y: cargas[i].posicion[1] };
            if (cargas[i].q >= 0) datosPositivas.push(dato);
            else datosNegativas.push(dato);
        }

        for (let i = 0; i < puntos.length; i++) {
            datosPuntos.push({ x: puntos[i][0], y: puntos[i][1] });
        }

        if (puntos.length > 0) {
            const campos = [];
            let campoMaximo = 0;

            for (let i = 0; i < puntos.length; i++) {
                let Ex = 0, Ey = 0;
                for (let j = 0; j < cargas.length; j++) {
                    const dx = puntos[i][0] - cargas[j].posicion[0];
                    const dy = puntos[i][1] - cargas[j].posicion[1];
                    const r2 = dx * dx + dy * dy;
                    if (r2 === 0) continue;

                    const r = Math.sqrt(r2);
                    const E = K * cargas[j].q / r2;
                    Ex += E * dx / r;
                    Ey += E * dy / r;
                }
                const magnitud = Math.sqrt(Ex * Ex + Ey * Ey);
                campos.push({ Ex, Ey, magnitud });
                if (magnitud > campoMaximo) campoMaximo = magnitud;
            }

            const escalaE = campoMaximo > 0 ? 1.0 / campoMaximo : 0;

            for (let i = 0; i < puntos.length; i++) {
                const x0 = puntos[i][0];
                const y0 = puntos[i][1];
                const x1 = x0 + campos[i].Ex * escalaE;
                const y1 = y0 + campos[i].Ey * escalaE;

                datasetsVectores.push(
                    ...crearVectorConFlecha(x0, y0, x1, y1, "#10b981", `Campo E (Punto ${i + 1})`, 2)
                );
            }
        }

        if (datosFuerza) {
            const cObj = cargas[datosFuerza.indice];
            const x0 = cObj.posicion[0];
            const y0 = cObj.posicion[1];

            const magnitudes = [
                datosFuerza.fuerzaNeta,
                ...datosFuerza.individuales.map(f => f.magnitud)
            ];
            const fuerzaMax = Math.max(...magnitudes);
            const escalaF = fuerzaMax > 0 ? 1.2 / fuerzaMax : 0;

            datosFuerza.individuales.forEach(f => {
                datasetsVectores.push(
                    ...crearVectorConFlecha(
                        x0, y0,
                        x0 + f.Fx * escalaF,
                        y0 + f.Fy * escalaF,
                        "#a855f7",
                        `F de q${f.origen + 1} (${f.interaccion})`,
                        2,
                        [5, 5]
                    )
                );
            });

            datasetsVectores.push(
                ...crearVectorConFlecha(
                    x0, y0,
                    x0 + datosFuerza.FxTotal * escalaF,
                    y0 + datosFuerza.FyTotal * escalaF,
                    "#f97316",
                    "Fuerza Neta",
                    3
                )
            );
        }

        miGrafica = new Chart(ctx, {
            type: "scatter",
            data: {
                datasets: [
                    {
                        label: "Cargas positivas (+)",
                        data: datosPositivas,
                        backgroundColor: "#ef4444",
                        pointRadius: 8,
                        pointStyle: "circle"
                    },
                    {
                        label: "Cargas negativas (-)",
                        data: datosNegativas,
                        backgroundColor: "#38bdf8",
                        pointRadius: 8,
                        pointStyle: "triangle"
                    },
                    {
                        label: "Puntos de cálculo",
                        data: datosPuntos,
                        backgroundColor: "#10b981",
                        pointRadius: 5
                    },
                    ...datasetsVectores
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: colorTexto,
                            filter: item => !item.text.startsWith("_punta_")
                        }
                    }
                },
                scales: {
                    x: {
                        type: "linear",
                        ticks: { color: colorTexto },
                        grid: { color: colorCuadricula },
                        title: { display: true, text: "Posición X (m)", color: colorTexto }
                    },
                    y: {
                        type: "linear",
                        ticks: { color: colorTexto },
                        grid: { color: colorCuadricula },
                        title: { display: true, text: "Posición Y (m)", color: colorTexto }
                    }
                }
            }
        });
    }
}

// ==========================================
// INICIALIZACIÓN
// ==========================================
document.getElementById("btnTema").addEventListener("click", alternarTema);
document.querySelectorAll('input[name="espacios"]').forEach(radio => {
    radio.addEventListener("change", inicializarFormulario);
});

window.addEventListener("DOMContentLoaded", () => {
    const temaGuardado = localStorage.getItem("temaSimulador") || "claro";
    aplicarTema(temaGuardado);
    inicializarFormulario();
});