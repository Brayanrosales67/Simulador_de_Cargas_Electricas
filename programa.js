
// Constante de Coulomb
const K = 8.99e9;

// Arreglo para guardar las cargas
let cargas = [];

// Arreglo para guardar los puntos
let puntos = [];

// Variable para guardar la grafica
let miGrafica = null;


// Funcion para agregar una carga

function agregarCarga() {

    let dimension = document.getElementById("dimension").value;

    let contenedor = document.getElementById("contenedorCargas");

    let nuevo = document.createElement("div");

    // Campo de carga
    let carga = document.createElement("input");

    carga.type = "number";
    carga.step = "any";
    carga.placeholder = "Carga (C)";

    // Campo X
    let x = document.createElement("input");

    x.type = "number";
    x.step = "any";
    x.placeholder = "Posicion X (m)";

    nuevo.appendChild(carga);
    nuevo.appendChild(x);

    // Campo Y si es 2D
    if (dimension == 2) {

        let y = document.createElement("input");

        y.type = "number";
        y.step = "any";
        y.placeholder = "Posicion Y (m)";

        nuevo.appendChild(y);
    }

    // Boton para guardar
    let boton = document.createElement("button");

    boton.textContent = "Guardar carga";

    boton.onclick = function() {

        // Comprobar que los campos tengan datos
        if (carga.value === "" || x.value === "" ||
            (dimension == 2 && nuevo.children[2].value === "")) {

            alert("Completa todos los campos.");
            return;
        }

        let q = Number(carga.value);
        let posX = Number(x.value);

        // Comprobar que sean numeros validos
        if (!Number.isFinite(q) || !Number.isFinite(posX)) {

            alert("Ingresa valores numericos validos.");
            return;
        }

        let posicion;

        if (dimension == 1) {

            posicion = [posX];

        } else {

            let posY = Number(nuevo.children[2].value);

            if (!Number.isFinite(posY)) {

                alert("Ingresa una posicion Y valida.");
                return;
            }

            posicion = [posX, posY];
        }

        // Revisar posiciones repetidas
        for (let i = 0; i < cargas.length; i++) {

            if (JSON.stringify(posicion) ===
                JSON.stringify(cargas[i].posicion)) {

                alert("Ya existe una carga en esa posicion.");
                return;
            }
        }

        // Guardar carga
        cargas.push({
            q: q,
            posicion: posicion
        });

        // Actualizar selector
        actualizarSelectorCargas();

        alert("Carga guardada correctamente.");

        console.log(cargas);

        boton.disabled = true;
    };

    nuevo.appendChild(boton);

    contenedor.appendChild(nuevo);
}


// Funcion para actualizar el selector de cargas

function actualizarSelectorCargas() {

    let selector = document.getElementById("cargaElegida");

    selector.innerHTML = '<option value="">Selecciona una carga</option>';

    for (let i = 0; i < cargas.length; i++) {

        let opcion = document.createElement("option");

        opcion.value = i;

        opcion.textContent = "Carga " + (i + 1) +
            " (" + cargas[i].q + " C)";

        selector.appendChild(opcion);
    }
}


// Funcion para agregar un punto

function agregarPunto() {

    let dimension = document.getElementById("dimension").value;

    let contenedor = document.getElementById("contenedorPuntos");

    let nuevo = document.createElement("div");

    // Campo X
    let x = document.createElement("input");

    x.type = "number";
    x.step = "any";
    x.placeholder = "Posicion X (m)";

    nuevo.appendChild(x);

    // Campo Y si es 2D
    if (dimension == 2) {

        let y = document.createElement("input");

        y.type = "number";
        y.step = "any";
        y.placeholder = "Posicion Y (m)";

        nuevo.appendChild(y);
    }

    // Boton para guardar punto
    let boton = document.createElement("button");

    boton.textContent = "Guardar punto";

    boton.onclick = function() {

        // Comprobar campos
        if (x.value === "" ||
            (dimension == 2 && nuevo.children[1].value === "")) {

            alert("Completa todos los campos.");
            return;
        }

        let posX = Number(x.value);

        if (!Number.isFinite(posX)) {

            alert("Ingresa una posicion X valida.");
            return;
        }

        let posicion;

        if (dimension == 1) {

            posicion = [posX];

        } else {

            let posY = Number(nuevo.children[1].value);

            if (!Number.isFinite(posY)) {

                alert("Ingresa una posicion Y valida.");
                return;
            }

            posicion = [posX, posY];
        }

        // Guardar punto
        puntos.push(posicion);

        alert("Punto guardado correctamente.");

        console.log(puntos);

        boton.disabled = true;
    };

    nuevo.appendChild(boton);

    contenedor.appendChild(nuevo);
}


// Funcion para calcular la fuerza electrica

function calcularFuerza() {

    let seleccion = document.getElementById("cargaElegida").value;

    let resultados = document.getElementById("fuerzaResultados");

    let dimension = document.getElementById("dimension").value;

    // Comprobar cantidad de cargas
    if (dimension == 1 && cargas.length < 2) {

        alert("Necesitas al menos dos cargas.");
        return;
    }

    if (dimension == 2 && cargas.length < 3) {

        alert("Necesitas al menos tres cargas.");
        return;
    }

    // Comprobar seleccion
    if (seleccion === "") {

        alert("Selecciona una carga.");
        return;
    }

    let indice = Number(seleccion);

    let cargaElegida = cargas[indice];

    if (!cargaElegida) {

        alert("Selecciona una carga valida.");
        return;
    }

    resultados.innerHTML = "";

    let FxTotal = 0;
    let FyTotal = 0;

    // Mostrar carga seleccionada
    let titulo = document.createElement("p");

    titulo.innerHTML =
        "<strong>Fuerzas sobre la carga " + (indice + 1) +
        "</strong>";

    resultados.appendChild(titulo);

    // Recorrer todas las cargas
    for (let i = 0; i < cargas.length; i++) {

        // No calcular la fuerza de una carga sobre si misma
        if (i == indice) {

            continue;
        }

        let dx = cargaElegida.posicion[0] - cargas[i].posicion[0];

        let dy = 0;

        if (dimension == 2) {

            dy = cargaElegida.posicion[1] - cargas[i].posicion[1];
        }

        // Distancia al cuadrado
        let r2 = dx * dx + dy * dy;

        // Evitar division entre cero
        if (r2 == 0) {

            alert("Dos cargas tienen la misma posicion.");
            resultados.innerHTML = "";
            return;
        }

        // Distancia
        let r = Math.sqrt(r2);

        // Calcular componentes de la fuerza
        let Fx = K * cargaElegida.q * cargas[i].q * dx / (r2 * r);

        let Fy = K * cargaElegida.q * cargas[i].q * dy / (r2 * r);

        // Sumar componentes
        FxTotal += Fx;
        FyTotal += Fy;

        // Magnitud de la fuerza individual
        let magnitud = Math.sqrt(Fx * Fx + Fy * Fy);

        let texto = document.createElement("p");

        // Mostrar resultados individuales
        if (dimension == 1) {

            let sentido = "Cero";

            if (Fx > 0) {
                sentido = "Derecha (+X)";
            }

            if (Fx < 0) {
                sentido = "Izquierda (-X)";
            }

            texto.innerHTML =
                "<strong>Fuerza de la carga " + (i + 1) + "</strong>" +
                "<br>Distancia = " + r.toExponential(4) + " m" +
                "<br>Fuerza = " + Fx.toExponential(4) + " N" +
                "<br>Sentido = " + sentido;

        } else {

            texto.innerHTML =
                "<strong>Fuerza de la carga " + (i + 1) + "</strong>" +
                "<br>Distancia = " + r.toExponential(4) + " m" +
                "<br>Fx = " + Fx.toExponential(4) + " N" +
                "<br>Fy = " + Fy.toExponential(4) + " N" +
                "<br>Magnitud = " + magnitud.toExponential(4) + " N";
        }

        resultados.appendChild(texto);
    }

    // Calcular magnitud de la fuerza neta
    let fuerzaNeta = Math.sqrt(FxTotal * FxTotal + FyTotal * FyTotal);

    let textoFinal = document.createElement("p");

    // Mostrar fuerza neta en 1D
    if (dimension == 1) {

        let sentido = "Fuerza neta igual a cero";

        if (FxTotal > 0) {

            sentido = "Hacia la derecha (+X)";

        } else if (FxTotal < 0) {

            sentido = "Hacia la izquierda (-X)";
        }

        textoFinal.innerHTML =
            "<strong>FUERZA NETA</strong>" +
            "<br>F = " + FxTotal.toExponential(4) + " N" +
            "<br>Sentido: " + sentido;

    } else {

        // Direccion de la fuerza neta
        let direccion = Math.atan2(FyTotal, FxTotal) * 180 / Math.PI;

        textoFinal.innerHTML =
            "<strong>FUERZA NETA</strong>" +
            "<br>Fx = " + FxTotal.toExponential(4) + " N" +
            "<br>Fy = " + FyTotal.toExponential(4) + " N" +
            "<br>Magnitud = " + fuerzaNeta.toExponential(4) + " N" +
            "<br>Direccion = " + direccion.toFixed(2) + " grados";
    }

    resultados.appendChild(textoFinal);
}


// Funcion para calcular el campo electrico

function calcular() {

    let dimension = document.getElementById("dimension").value;

    let resultados = document.getElementById("resultados");

    // Comprobar que existan cargas y al menos tres puntos
    if (cargas.length == 0 || puntos.length < 3) {

        alert("Debes ingresar al menos una carga y tres puntos.");
        return;
    }

    // Limpiar resultados anteriores
    resultados.innerHTML = "";

    // Recorrer los puntos
    for (let i = 0; i < puntos.length; i++) {

        let Ex = 0;
        let Ey = 0;

        // Recorrer las cargas
        for (let j = 0; j < cargas.length; j++) {

            let dx = puntos[i][0] - cargas[j].posicion[0];

            let dy = 0;

            if (dimension == 2) {

                dy = puntos[i][1] - cargas[j].posicion[1];
            }

            // Distancia al cuadrado
            let r2 = dx * dx + dy * dy;

            // Evitar division entre cero
            if (r2 == 0) {

                alert("Un punto coincide con la posicion de una carga.");

                resultados.innerHTML = "";

                return;
            }

            // Distancia
            let r = Math.sqrt(r2);

            // Campo electrico
            let E = K * cargas[j].q / r2;

            // Componentes del campo
            Ex += E * dx / r;

            if (dimension == 2) {

                Ey += E * dy / r;
            }
        }

        // Magnitud del campo
        let magnitud = Math.sqrt(Ex * Ex + Ey * Ey);

        // Mostrar resultados
        let texto = document.createElement("p");

        if (dimension == 1) {

            let sentido = "Campo igual a cero";

            if (Ex > 0) {
                sentido = "Hacia la derecha (+X)";
            }

            if (Ex < 0) {
                sentido = "Hacia la izquierda (-X)";
            }

            texto.innerHTML =
                "<strong>Punto " + (i + 1) + "</strong>" +
                "<br>Campo electrico = " + Ex.toExponential(4) + " N/C" +
                "<br>Sentido = " + sentido;

        } else {

            texto.innerHTML =
                "<strong>Punto " + (i + 1) + "</strong>" +
                "<br>Ex = " + Ex.toExponential(4) + " N/C" +
                "<br>Ey = " + Ey.toExponential(4) + " N/C" +
                "<br>Magnitud = " + magnitud.toExponential(4) + " N/C";
        }

        resultados.appendChild(texto);
    }

    // Actualizar grafica
    graficar();
}


// Funcion para generar la grafica

function graficar() {

    let dimension = document.getElementById("dimension").value;

    // Comprobar que Chart.js este conectado
    if (typeof Chart === "undefined") {

        alert("No se pudo cargar Chart.js. Revisa tu conexion a Internet.");
        return;
    }

    // Eliminar grafica anterior
    if (miGrafica != null) {

        miGrafica.destroy();
    }

    let ctx = document.getElementById("miGrafica");

    // Grafica 1D
    if (dimension == 1) {

        let datos = [];

        // Calcular campo desde -10 hasta 10 metros
        for (let x = -10; x <= 10; x += 0.5) {

            let E = 0;
            let coincide = false;

            for (let i = 0; i < cargas.length; i++) {

                let distancia = x - cargas[i].posicion[0];

                if (distancia == 0) {

                    coincide = true;
                    break;
                }

                E += K * cargas[i].q *
                    distancia / Math.pow(Math.abs(distancia), 3);
            }

            if (coincide) {

                datos.push({x: x, y: null});

            } else {

                datos.push({x: x, y: E});
            }
        }

        miGrafica = new Chart(ctx, {

            type: "scatter",

            data: {

                datasets: [{

                    label: "Campo electrico (N/C)",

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

                    x: {

                        type: "linear",

                        title: {

                            display: true,

                            text: "Posicion X (m)"
                        }
                    },

                    y: {

                        title: {

                            display: true,

                            text: "Campo electrico (N/C)"
                        }
                    }
                }
            }
        });

    } else {

        // Grafica 2D

        let datosPositivas = [];
        let datosNegativas = [];
        let datosPuntos = [];
        let vectores = [];

        // Separar cargas positivas y negativas
        for (let i = 0; i < cargas.length; i++) {

            let dato = {

                x: cargas[i].posicion[0],

                y: cargas[i].posicion[1]
            };

            if (cargas[i].q >= 0) {

                datosPositivas.push(dato);

            } else {

                datosNegativas.push(dato);
            }
        }

        // Guardar posiciones de los puntos
        for (let i = 0; i < puntos.length; i++) {

            datosPuntos.push({

                x: puntos[i][0],

                y: puntos[i][1]
            });
        }

        // Calcular campos en los puntos para representar vectores
        let campos = [];
        let campoMaximo = 0;

        for (let i = 0; i < puntos.length; i++) {

            let Ex = 0;
            let Ey = 0;

            for (let j = 0; j < cargas.length; j++) {

                let dx = puntos[i][0] - cargas[j].posicion[0];
                let dy = puntos[i][1] - cargas[j].posicion[1];

                let r2 = dx * dx + dy * dy;
                let r = Math.sqrt(r2);

                let E = K * cargas[j].q / r2;

                Ex += E * dx / r;
                Ey += E * dy / r;
            }

            let magnitud = Math.sqrt(Ex * Ex + Ey * Ey);

            campos.push({

                Ex: Ex,
                Ey: Ey,
                magnitud: magnitud
            });

            if (magnitud > campoMaximo) {

                campoMaximo = magnitud;
            }
        }

        // Escala para mostrar los vectores
        let escala = campoMaximo > 0 ? 0.5 / campoMaximo : 0;

        // Crear lineas que representan los vectores del campo
        for (let i = 0; i < puntos.length; i++) {

            let inicioX = puntos[i][0];
            let inicioY = puntos[i][1];

            let finalX = inicioX + campos[i].Ex * escala;
            let finalY = inicioY + campos[i].Ey * escala;

            vectores.push({

                label: "Vector de campo " + (i + 1),

                data: [
                    {x: inicioX, y: inicioY},
                    {x: finalX, y: finalY}
                ],

                showLine: true,

                pointRadius: 0,

                borderWidth: 2
            });
        }

        miGrafica = new Chart(ctx, {

            type: "scatter",

            data: {

                datasets: [

                    {

                        label: "Cargas positivas (+)",

                        data: datosPositivas,

                        pointRadius: 8,

                        pointStyle: "circle"
                    },

                    {

                        label: "Cargas negativas (-)",

                        data: datosNegativas,

                        pointRadius: 8,

                        pointStyle: "triangle"
                    },

                    {

                        label: "Puntos de calculo",

                        data: datosPuntos,

                        pointRadius: 5
                    },

                    ...vectores
                ]
            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                scales: {

                    x: {

                        type: "linear",

                        title: {

                            display: true,

                            text: "Posicion X (m)"
                        }
                    },

                    y: {

                        type: "linear",

                        title: {

                            display: true,

                            text: "Posicion Y (m)"
                        }
                    }
                }
            }
        });
    }
}
