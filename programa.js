// Constante de Coulomb
const K = 8.99e9;

// Arreglos de datos
let cargas = [];
let puntos = [];
let miGrafica = null;

// Función auxiliar para leer correctamente la dimensión (1 o 2)
function obtenerDimension() {
    const seleccionado = document.querySelector('input[name="espacios"]:checked');
    return seleccionado ? Number(seleccionado.value) : 1;
}

// Detectar cambio entre 1D y 2D para habilitar/deshabilitar los campos Y y reiniciar datos
document.querySelectorAll('input[name="espacios"]').forEach(radio => {
    radio.addEventListener("change", () => {
        const es2D = obtenerDimension() === 2;

        const cargaY = document.getElementById("inputCargaY");
        const puntoY = document.getElementById("inputPuntoY");

        cargaY.disabled = !es2D;
        puntoY.disabled = !es2D;

        if (!es2D) {
            cargaY.value = "";
            puntoY.value = "";
        }

        // Reiniciar listas al cambiar de dimensión para evitar inconsistencias
        cargas = [];
        puntos = [];
        document.getElementById("listaCargas").innerHTML = "";
        document.getElementById("listaPuntos").innerHTML = "";
        document.getElementById("fuerzaResultados").innerHTML = "";
        document.getElementById("resultados").innerHTML = "";
        actualizarSelectorCargas();
        if (miGrafica != null) {
            miGrafica.destroy();
            miGrafica = null;
        }
    });
});

// Función para guardar una carga desde los inputs fijos
function agregarCarga() {
    const dimension = obtenerDimension();
    const inputQ = document.getElementById("inputCargaQ");
    const inputX = document.getElementById("inputCargaX");
    const inputY = document.getElementById("inputCargaY");

    if (inputQ.value === "" || inputX.value === "" || (dimension === 2 && inputY.value === "")) {
        alert("Completa todos los campos de la carga.");
        return;
    }

    const q = Number(inputQ.value);
    const posX = Number(inputX.value);
    const posY = dimension === 2 ? Number(inputY.value) : 0;

    if (!Number.isFinite(q) || !Number.isFinite(posX) || (dimension === 2 && !Number.isFinite(posY))) {
        alert("Ingresa valores numéricos válidos.");
        return;
    }

    const posicion = dimension === 1 ? [posX] : [posX, posY];

    // Revisar posiciones repetidas
    for (let i = 0; i < cargas.length; i++) {
        if (JSON.stringify(posicion) === JSON.stringify(cargas[i].posicion)) {
            alert("Ya existe una carga en esa posición.");
            return;
        }
    }

    cargas.push({ q: q, posicion: posicion });

    // Mostrar en la lista visual
    const li = document.createElement("li");
    li.textContent = dimension === 1
        ? `Carga ${cargas.length}: q = ${q} C, X = ${posX} m`
        : `Carga ${cargas.length}: q = ${q} C, (${posX} m, ${posY} m)`;
    document.getElementById("listaCargas").appendChild(li);

    // Limpiar campos para la siguiente carga
    inputQ.value = "";
    inputX.value = "";
    inputY.value = "";

    actualizarSelectorCargas();
}

// Función para actualizar el selector de cargas
function actualizarSelectorCargas() {
    const selector = document.getElementById("cargaElegida");
    selector.innerHTML = '<option value="">Selecciona una carga</option>';

    for (let i = 0; i < cargas.length; i++) {
        const opcion = document.createElement("option");
        opcion.value = i;
        opcion.textContent = `Carga ${i + 1} (${cargas[i].q} C)`;
        selector.appendChild(opcion);
    }
}

// Función para guardar un punto desde los inputs fijos
function agregarPunto() {
    const dimension = obtenerDimension();
    const inputX = document.getElementById("inputPuntoX");
    const inputY = document.getElementById("inputPuntoY");

    if (inputX.value === "" || (dimension === 2 && inputY.value === "")) {
        alert("Completa todos los campos del punto.");
        return;
    }

    const posX = Number(inputX.value);
    const posY = dimension === 2 ? Number(inputY.value) : 0;

    if (!Number.isFinite(posX) || (dimension === 2 && !Number.isFinite(posY))) {
        alert("Ingresa coordenadas numéricas válidas.");
        return;
    }

    const posicion = dimension === 1 ? [posX] : [posX, posY];
    puntos.push(posicion);

    // Mostrar en la lista visual
    const li = document.createElement("li");
    li.textContent = dimension === 1
        ? `Punto ${puntos.length}: X = ${posX} m`
        : `Punto ${puntos.length}: (${posX} m, ${posY} m)`;
    document.getElementById("listaPuntos").appendChild(li);

    // Limpiar campos
    inputX.value = "";
    inputY.value = "";
}

// Función para calcular la fuerza eléctrica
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

    const titulo = document.createElement("p");
    titulo.innerHTML = `<strong>Fuerzas sobre la carga ${indice + 1}</strong>`;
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
        const texto = document.createElement("p");

        if (dimension === 1) {
            let sentido = "Cero";
            if (Fx > 0) sentido = "Derecha (+X)";
            if (Fx < 0) sentido = "Izquierda (-X)";

            texto.innerHTML =
                `<strong>Fuerza de la carga ${i + 1}</strong>` +
                `<br>Distancia = ${r.toExponential(4)} m` +
                `<br>Fuerza = ${Fx.toExponential(4)} N` +
                `<br>Sentido = ${sentido}`;
        } else {
            texto.innerHTML =
                `<strong>Fuerza de la carga ${i + 1}</strong>` +
                `<br>Distancia = ${r.toExponential(4)} m` +
                `<br>Fx = ${Fx.toExponential(4)} N` +
                `<br>Fy = ${Fy.toExponential(4)} N` +
                `<br>Magnitud = ${magnitud.toExponential(4)} N`;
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
            `<br>F = ${FxTotal.toExponential(4)} N` +
            `<br>Sentido: ${sentido}`;
    } else {
        const direccion = Math.atan2(FyTotal, FxTotal) * 180 / Math.PI;
        textoFinal.innerHTML =
            `<strong>FUERZA NETA</strong>` +
            `<br>Fx = ${FxTotal.toExponential(4)} N` +
            `<br>Fy = ${FyTotal.toExponential(4)} N` +
            `<br>Magnitud = ${fuerzaNeta.toExponential(4)} N` +
            `<br>Dirección = ${direccion.toFixed(2)} grados`;
    }

    resultados.appendChild(textoFinal);
}

// Función para calcular el campo eléctrico
function calcular() {
    const dimension = obtenerDimension();
    const resultados = document.getElementById("resultados");

    if (cargas.length === 0 || puntos.length < 3) {
        alert("Debes ingresar al menos una carga y tres puntos.");
        return;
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
                `<br>Campo eléctrico = ${Ex.toExponential(4)} N/C` +
                `<br>Sentido = ${sentido}`;
        } else {
            texto.innerHTML =
                `<strong>Punto ${i + 1}</strong>` +
                `<br>Ex = ${Ex.toExponential(4)} N/C` +
                `<br>Ey = ${Ey.toExponential(4)} N/C` +
                `<br>Magnitud = ${magnitud.toExponential(4)} N/C`;
        }

        resultados.appendChild(texto);
    }

    graficar();
}

// Función para generar la gráfica
function graficar() {
    const dimension = obtenerDimension();

    if (typeof Chart === "undefined") {
        alert("No se pudo cargar Chart.js. Revisa tu conexión a Internet.");
        return;
    }

    if (miGrafica != null) {
        miGrafica.destroy();
    }

    const ctx = document.getElementById("miGrafica");

    if (dimension === 1) {
        const datos = [];

        for (let x = -10; x <= 10; x += 0.5) {
            let E = 0;
            let coincide = false;

            for (let i = 0; i < cargas.length; i++) {
                const distancia = x - cargas[i].posicion[0];
                if (distancia === 0) {
                    coincide = true;
                    break;
                }
                E += K * cargas[i].q * distancia / Math.pow(Math.abs(distancia), 3);
            }

            datos.push(coincide ? { x: x, y: null } : { x: x, y: E });
        }

        miGrafica = new Chart(ctx, {
            type: "scatter",
            data: {
                datasets: [{
                    label: "Campo eléctrico (N/C)",
                    data: datos,
                    showLine: true,
                    borderWidth: 2,
                    pointRadius: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { type: "linear", title: { display: true, text: "Posición X (m)" } },
                    y: { title: { display: true, text: "Campo eléctrico (N/C)" } }
                }
            }
        });
    } else {
        const datosPositivas = [];
        const datosNegativas = [];
        const datosPuntos = [];
        const vectores = [];

        for (let i = 0; i < cargas.length; i++) {
            const dato = { x: cargas[i].posicion[0], y: cargas[i].posicion[1] };
            if (cargas[i].q >= 0) datosPositivas.push(dato);
            else datosNegativas.push(dato);
        }

        for (let i = 0; i < puntos.length; i++) {
            datosPuntos.push({ x: puntos[i][0], y: puntos[i][1] });
        }

        const campos = [];
        let campoMaximo = 0;

        for (let i = 0; i < puntos.length; i++) {
            let Ex = 0;
            let Ey = 0;

            for (let j = 0; j < cargas.length; j++) {
                const dx = puntos[i][0] - cargas[j].posicion[0];
                const dy = puntos[i][1] - cargas[j].posicion[1];
                const r2 = dx * dx + dy * dy;
                const r = Math.sqrt(r2);
                const E = K * cargas[j].q / r2;

                Ex += E * dx / r;
                Ey += E * dy / r;
            }

            const magnitud = Math.sqrt(Ex * Ex + Ey * Ey);
            campos.push({ Ex: Ex, Ey: Ey, magnitud: magnitud });

            if (magnitud > campoMaximo) campoMaximo = magnitud;
        }

        const escala = campoMaximo > 0 ? 0.5 / campoMaximo : 0;

        for (let i = 0; i < puntos.length; i++) {
            const inicioX = puntos[i][0];
            const inicioY = puntos[i][1];
            const finalX = inicioX + campos[i].Ex * escala;
            const finalY = inicioY + campos[i].Ey * escala;

            vectores.push({
                label: `Vector de campo ${i + 1}`,
                data: [{ x: inicioX, y: inicioY }, { x: finalX, y: finalY }],
                showLine: true,
                pointRadius: 0,
                borderWidth: 2
            });
        }

        miGrafica = new Chart(ctx, {
            type: "scatter",
            data: {
                datasets: [
                    { label: "Cargas positivas (+)", data: datosPositivas, pointRadius: 8, pointStyle: "circle" },
                    { label: "Cargas negativas (-)", data: datosNegativas, pointRadius: 8, pointStyle: "triangle" },
                    { label: "Puntos de cálculo", data: datosPuntos, pointRadius: 5 },
                    ...vectores
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { type: "linear", title: { display: true, text: "Posición X (m)" } },
                    y: { type: "linear", title: { display: true, text: "Posición Y (m)" } }
                }
            }
        });
    }
}