// Carregar o dataset
d3.csv("athlete_events.csv").then(data => {
  console.log("Dataset carregado:", data);

  // Inicializar todas as visualizações
  initVisualization1(data); // Visualização 1: Total de Medalhas
  initVisualization2(data); // Visualização 2: Scatterplot Altura x Peso  
  initVisualization3(data); // Visualização 3
});

function initVisualization1(data) {
  // Extrair esportes únicos
  const sports = Array.from(new Set(data.map(d => d.Sport))).sort();

  // Preencher o dropdown com os esportes
  const dropdown = d3.select("#sport-select");
  dropdown.selectAll("option")
    .data(sports)
    .enter()
    .append("option")
    .text(d => d)
    .attr("value", d => d);

  // Configurações iniciais do gráfico
  const width = 900; // Largura fixa do gráfico
  const barHeight = 30; // Altura fixa para cada barra
  const minHeight = 200; // Altura mínima do gráfico
  const fontSize = 12; // Tamanho da fonte dos rótulos

  const svg = d3.select("#bar-chart-container")
    .append("svg")
    .attr("width", width);

  // Função para atualizar o gráfico
  function updateChart(selectedSport) {
    // Filtrar os dados pelo esporte selecionado
    const filteredData = data.filter(d => d.Sport === selectedSport && d.Medal && d.Medal !== "NA");
    const medalCounts = d3.rollups(
      filteredData,
      v => v.length,
      d => d.NOC
    ).map(([country, count]) => ({ country, count }));

    // Ordenar os dados por número de medalhas (decrescente)
    medalCounts.sort((a, b) => b.count - a.count);

    // Calcular altura dinâmica com tamanho mínimo
    const adjustedHeight = Math.max(medalCounts.length * barHeight, minHeight);

    // Atualizar a altura do SVG
    svg.attr("height", adjustedHeight + 90); // Adiciona espaço para o título e legendas

    // Configurar escalas
    const xScale = d3.scaleLinear()
      .domain([0, d3.max(medalCounts, d => d.count) || 1]) // Garantir que o domínio seja válido
      .range([0, width - 150]);

    const yScale = d3.scaleBand()
      .domain(medalCounts.map(d => d.country))
      .range([0, adjustedHeight])
      .paddingInner(0.2);

    // Atualizar grupos eixos
    svg.selectAll("g").remove();

    const g = svg.append("g").attr("transform", `translate(150,50)`);

    g.append("g")
      .attr("class", "x-axis")
      .attr("transform", `translate(0,${adjustedHeight})`)
      .call(d3.axisBottom(xScale).ticks(5))
      .selectAll("text")
      .style("fill", "#e0e0e0")
      .style("font-size", "12px");

    g.append("text") // Legenda do eixo X
      .attr("class", "x-axis-label")
      .attr("x", (width - 150) / 2)
      .attr("y", adjustedHeight + 40) // Ajuste de posição abaixo do eixo
      .attr("text-anchor", "middle")
      .style("fill", "#e0e0e0")
      .style("font-size", "14px")
      .text("Número de Medalhas");

    g.append("g")
      .attr("class", "y-axis")
      .call(d3.axisLeft(yScale).tickSize(0).tickPadding(10))
      .selectAll("text")
      .style("fill", "#e0e0e0")
      .style("font-size", "12px");

    // Renderizar barras
    const bars = g.selectAll(".bar")
      .data(medalCounts, d => d.country);

    bars.enter()
      .append("rect")
      .attr("class", "bar")
      .attr("x", 0)
      .attr("y", d => yScale(d.country))
      .attr("width", d => xScale(d.count))
      .attr("height", barHeight - 5)
      .style("fill", "#4caf50")
      .on("click", (event, d) => renderAthleteList(d.country, selectedSport))
      .on("mouseover", function () {
        d3.select(this).style("fill", "#66bb6a");
      })
      .on("mouseout", function () {
        d3.select(this).style("fill", "#4caf50");
      })
      .merge(bars)
      .transition()
      .duration(500)
      .attr("width", d => xScale(d.count))
      .attr("y", d => yScale(d.country));

    bars.exit().remove();

    // Adicionar título ao gráfico
    svg.selectAll(".chart-title").remove();
    svg.append("text")
      .attr("class", "chart-title")
      .attr("x", width / 2)
      .attr("y", 20)
      .attr("text-anchor", "middle")
      .style("fill", "#ffffff")
      .style("font-size", "18px")
      .style("font-weight", "bold")
      .text(`Total de Medalhas por País - ${selectedSport}`);
  }

  // Função para exibir a lista de atletas ao clicar no país
  function renderAthleteList(country, sport) {
    const athleteListContainer = d3.select("#athlete-details-container");
    const athleteList = d3.select("#athlete-details");

    // Atualizar o título com o nome do país
    athleteListContainer.select("h3").remove();
    athleteListContainer
      .insert("h3", ":first-child")
      .text(`Atletas e Medalhas - ${country}`)
      .style("color", "#ffffff");

    athleteList.selectAll("*").remove(); // Limpar a lista anterior

    // Filtrar atletas com medalhas válidas
    const filteredAthletes = data.filter(
      d => d.NOC === country && d.Sport === sport && d.Medal && d.Medal !== "NA"
    );

    if (filteredAthletes.length === 0) {
      athleteList.append("li").text("Nenhum atleta encontrado.");
      return;
    }

    // Renderizar lista de atletas
    filteredAthletes.forEach(athlete => {
      athleteList
        .append("li")
        .attr("class", `medal-${athlete.Medal.toLowerCase()}`)
        .html(`
          <span>${athlete.Name}</span>
          <span class="medal">${athlete.Medal}</span>
        `);
    });
  }

  // Atualizar o gráfico quando o dropdown mudar
  dropdown.on("change", function () {
    const selectedSport = this.value;
    updateChart(selectedSport);
  });

  // Renderizar o gráfico inicial com o primeiro esporte
  updateChart(sports[0]);
}
function initVisualization2(data) {
  // Extrair anos e esportes únicos
  const years = Array.from(new Set(data.map(d => +d.Year).filter(y => !isNaN(y)))).sort();
  const sports = Array.from(new Set(data.map(d => d.Sport))).sort();

  // Criar mapeamento de formas por esporte
  const shapes = d3.scaleOrdinal()
    .domain(sports)
    .range(["circle", "square", "triangle", "diamond", "cross", "star"]); // Exemplos de formas

  // Preencher o dropdown com os anos
  const dropdown = d3.select("#year-select");
  dropdown.selectAll("option")
    .data(years)
    .enter()
    .append("option")
    .text(d => d)
    .attr("value", d => d);

  // Configurações do Scatterplot
  const margin = { top: 50, right: 30, bottom: 50, left: 60 };
  const width = 900 - margin.left - margin.right;
  const height = 600 - margin.top - margin.bottom;

  const svg = d3.select("#scatterplot-chart")
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  // Tooltip para informações detalhadas
  const tooltip = d3.select("body").append("div")
    .attr("class", "tooltip")
    .style("visibility", "hidden");

  // Escalas
  const xScale = d3.scaleLinear().range([0, width]);
  const yScale = d3.scaleLinear().range([height, 0]);
  const colorScale = d3.scaleSequential(d3.interpolateBlues);

  // Função para desenhar diferentes formas
  function drawShape(shape, size) {
    if (shape === "circle") return d3.symbol().type(d3.symbolCircle).size(size)();
    if (shape === "square") return d3.symbol().type(d3.symbolSquare).size(size)();
    if (shape === "triangle") return d3.symbol().type(d3.symbolTriangle).size(size)();
    if (shape === "diamond") return d3.symbol().type(d3.symbolDiamond).size(size)();
    if (shape === "cross") return d3.symbol().type(d3.symbolCross).size(size)();
    if (shape === "star") return d3.symbol().type(d3.symbolStar).size(size)();
  }

  // Função para atualizar o scatterplot
  function updateScatterplot(selectedYear) {
    // Filtrar dados válidos (com altura e peso)
    const filteredData = data.filter(
      d => d.Year == selectedYear && d.Height && d.Weight && !isNaN(d.Height) && !isNaN(d.Weight)
    );

    // Atualizar escalas
    xScale.domain([d3.min(filteredData, d => +d.Weight) - 5, d3.max(filteredData, d => +d.Weight) + 5]);
    yScale.domain([d3.min(filteredData, d => +d.Height) - 5, d3.max(filteredData, d => +d.Height) + 5]);
    colorScale.domain([d3.min(filteredData, d => +d.Weight), d3.max(filteredData, d => +d.Weight)]);

    // Atualizar eixos X e Y
    svg.selectAll(".x-axis").remove();
    svg.selectAll(".y-axis").remove();

    svg.append("g")
      .attr("class", "x-axis")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(xScale).ticks(10))
      .selectAll("text")
      .style("fill", "#e0e0e0");

    svg.append("text") // Legenda do eixo X
      .attr("class", "x-axis-label")
      .attr("x", width / 2)
      .attr("y", height + 40)
      .attr("text-anchor", "middle")
      .style("fill", "#e0e0e0")
      .text("Peso (kg)");

    svg.append("g")
      .attr("class", "y-axis")
      .call(d3.axisLeft(yScale).ticks(10))
      .selectAll("text")
      .style("fill", "#e0e0e0");

    svg.append("text") // Legenda do eixo Y
      .attr("class", "y-axis-label")
      .attr("x", -height / 2)
      .attr("y", -50)
      .attr("text-anchor", "middle")
      .attr("transform", "rotate(-90)")
      .style("fill", "#e0e0e0")
      .text("Altura (cm)");

    // Renderizar pontos no scatterplot
    const points = svg.selectAll(".shape")
      .data(filteredData, d => d.ID);

    points.enter()
      .append("path")
      .attr("class", "shape")
      .attr("transform", d => `translate(${xScale(d.Weight)},${yScale(d.Height)})`)
      .attr("d", d => drawShape(shapes(d.Sport), 100))
      .attr("fill", d => colorScale(d.Weight))
      .attr("stroke", "#ffffff")
      .attr("stroke-width", 0.5)
      .on("mouseover", function (event, d) {
        tooltip.style("visibility", "visible")
          .html(`<strong>Nome:</strong> ${d.Name}<br>
                 <strong>Esporte:</strong> ${d.Sport}<br>
                 <strong>Altura:</strong> ${d.Height} cm<br>
                 <strong>Peso:</strong> ${d.Weight} kg`);
        d3.select(this).attr("stroke-width", 2);
      })
      .on("mousemove", event => {
        tooltip.style("top", `${event.pageY - 10}px`).style("left", `${event.pageX + 10}px`);
      })
      .on("mouseout", function () {
        tooltip.style("visibility", "hidden");
        d3.select(this).attr("stroke-width", 0.5);
      })
      .merge(points)
      .transition()
      .duration(500)
      .attr("transform", d => `translate(${xScale(d.Weight)},${yScale(d.Height)})`)
      .attr("fill", d => colorScale(d.Weight));

    points.exit().remove();

    // Legenda
    svg.selectAll(".legend").remove();
    const legend = svg.append("g")
      .attr("class", "legend")
      .attr("transform", `translate(${width - 100}, 10)`);

    sports.forEach((sport, i) => {
      const legendRow = legend.append("g")
        .attr("transform", `translate(0, ${i * 20})`);

      legendRow.append("path")
        .attr("d", drawShape(shapes(sport), 100))
        .attr("fill", "#ffffff")
        .attr("stroke", "#ffffff")
        .attr("stroke-width", 0.5)
        .attr("transform", "translate(-10, 5)");

      legendRow.append("text")
        .attr("x", 15)
        .attr("y", 10)
        .attr("fill", "#e0e0e0")
        .style("font-size", "12px")
        .text(sport);
    });
  }

  dropdown.on("change", function () {
    const selectedYear = this.value;
    updateScatterplot(selectedYear);
  });

  updateScatterplot(years[0]);
}

function initVisualization3(data) {
  // Preparar os dados para total de atletas e medalhas por país e ano
  const groupedData = d3.group(
    data.filter(d => d.Medal), // Apenas atletas com medalhas
    d => d.Year,
    d => d.NOC
  );

  const processedData = [];
  groupedData.forEach((countries, year) => {
    countries.forEach((athletes, country) => {
      processedData.push({
        Year: year,
        Country: country,
        TotalAthletes: new Set(athletes.map(d => d.ID)).size,
        TotalMedals: athletes.length,
      });
    });
  });

  // Configurações do gráfico
  const margin = { top: 50, right: 30, bottom: 50, left: 50 }; // Aumentar a margem superior
  const width = 900 - margin.left - margin.right;
  const height = 600 - margin.top - margin.bottom;

  const svg = d3.select("#scatterplot-animation-container")
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const xScale = d3.scaleLinear().range([0, width]);
  const yScale = d3.scaleLinear().range([height, 0]);

  const xAxis = svg.append("g")
    .attr("class", "x-axis")
    .attr("transform", `translate(0,${height})`);

  const yAxis = svg.append("g")
    .attr("class", "y-axis");

  svg.append("text")
    .attr("class", "x-label")
    .attr("text-anchor", "middle")
    .attr("x", width / 2)
    .attr("y", height + 40)
    .text("Total de Atletas");

  svg.append("text")
    .attr("class", "y-label")
    .attr("text-anchor", "middle")
    .attr("x", -height / 2)
    .attr("y", -40)
    .attr("transform", "rotate(-90)")
    .text("Total de Medalhas");

  const tooltip = d3.select("body")
    .append("div")
    .attr("class", "tooltip")
    .style("visibility", "hidden");

  // Função para atualizar o gráfico
  function updateChart(year) {
    const yearData = processedData.filter(d => d.Year == year);

    xScale.domain([0, d3.max(yearData, d => d.TotalAthletes) || 1]);
    yScale.domain([0, d3.max(yearData, d => d.TotalMedals) || 1]);

    xAxis.call(d3.axisBottom(xScale));
    yAxis.call(d3.axisLeft(yScale));

    // Atualizar título do ano no gráfico
    svg.selectAll(".year-label").remove(); // Remover o título anterior
    svg.append("text")
      .attr("class", "year-label")
      .attr("x", width / 2)
      .attr("y", -20) // Ajustar a posição vertical
      .attr("text-anchor", "middle")
      .attr("font-size", "20px")
      .attr("fill", "black")
      .text(`Ano: ${year}`);

    const points = svg.selectAll(".circle")
      .data(yearData, d => d.Country);

    points.enter()
      .append("circle")
      .attr("class", "circle")
      .attr("cx", d => xScale(d.TotalAthletes))
      .attr("cy", d => yScale(d.TotalMedals))
      .attr("r", 5)
      .attr("fill", "steelblue")
      .on("mouseover", function (event, d) {
        tooltip.style("visibility", "visible")
          .html(`<strong>País:</strong> ${d.Country}<br>
                 <strong>Total de Atletas:</strong> ${d.TotalAthletes}<br>
                 <strong>Total de Medalhas:</strong> ${d.TotalMedals}`);
      })
      .on("mousemove", event => {
        tooltip.style("top", `${event.pageY - 10}px`).style("left", `${event.pageX + 10}px`);
      })
      .on("mouseout", () => {
        tooltip.style("visibility", "hidden");
      })
      .merge(points)
      .transition()
      .duration(1000)
      .attr("cx", d => xScale(d.TotalAthletes))
      .attr("cy", d => yScale(d.TotalMedals));

    points.exit().remove();
  }

  // Configurar animação
  let interval;
  const years = Array.from(new Set(processedData.map(d => d.Year))).sort();
  let currentIndex = 0;
  
  // Função para iniciar a animação
  function startAnimation() {
    if (interval) return; // Evitar múltiplos intervalos
    interval = setInterval(() => {
      updateChart(years[currentIndex]);
      currentIndex = (currentIndex + 1) % years.length; // Reiniciar ao final
    }, 1500);
  }
  
  // Função para parar a animação
  function stopAnimation() {
    clearInterval(interval);
    interval = null;
  }
  
  // Função para reiniciar a animação
  function restartAnimation() {
    stopAnimation(); // Garantir que a animação anterior pare
    currentIndex = 0; // Voltar para o primeiro ano
    startAnimation(); // Iniciar a animação novamente
  }
  
  // Botões de controle
  d3.select("#start-animation").on("click", startAnimation);
  d3.select("#stop-animation").on("click", stopAnimation);
  d3.select("#restart-animation").on("click", restartAnimation);
  
  // Renderizar o primeiro ano ao carregar
  updateChart(years[0]);
  
}
