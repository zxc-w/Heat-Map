import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

const h = 700;
const w = 1500;
const padding = 80;
const svg = d3.select("svg");
const tooltip = d3.select("#tooltip");

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

fetch(
  "https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/global-temperature.json"
)
  .then((res) => res.json())
  .then((data) => {
    const years = [...new Set(data.monthlyVariance.map((d) => d.year))];
    const temps = data.monthlyVariance.map(
      (d) => data.baseTemperature + d.variance
    );
    const [minTemp, maxTemp] = d3.extent(temps);
    const colorScale = d3
      .scaleSequential()
      .domain([maxTemp, minTemp])
      .interpolator(d3.interpolateRdYlBu);

    svg
      .attr("viewBox", `0 0 ${w} ${h}`)
      .attr("preserveAspectRatio", "xMidYMid meet");

    const xScale = d3
      .scaleBand()
      .domain(years)
      .range([padding, w - padding]);

    const yScale = d3
      .scaleBand()
      .domain(d3.range(1, 13))
      .range([padding, h - padding]);

    const xAxis = d3
      .axisBottom(xScale)
      .tickValues(years.filter((y) => y % 10 === 0));
    const yAxis = d3.axisLeft(yScale).tickFormat((d) => months[d - 1]);

    svg
      .append("g")
      .attr("transform", `translate(0, ${h - padding})`)
      .attr("id", "x-axis")
      .call(xAxis);

    svg
      .append("g")
      .attr("transform", `translate(${padding}, 0)`)
      .attr("id", "y-axis")
      .call(yAxis);

    svg
      .selectAll("rect")
      .data(data.monthlyVariance)
      .join("rect")
      .attr("class", "cell")
      .attr("x", (d) => xScale(d.year))
      .attr("y", (d) => yScale(d.month))
      .attr("width", xScale.bandwidth())
      .attr("height", yScale.bandwidth())
      .attr("data-month", (d) => d.month - 1)
      .attr("data-year", (d) => d.year)
      .attr("data-temp", (d) => d.variance + data.baseTemperature)
      .attr("fill", (d) => colorScale(data.baseTemperature + d.variance))
      .on("mouseover", function (event, d) {
        d3.select(this).classed("active", true);
        const temp = (data.baseTemperature + d.variance).toFixed(2);
        tooltip
          .style("opacity", 1)
          .html(
            `
            <strong>${d.year} - ${months[d.month - 1]}</strong><br/>
            Temp: ${temp}℃<br/>
            Variance: ${d.variance.toFixed(2)}℃
          `
          )
          .attr("data-year", d.year)
          .style("left", event.pageX + 10 + "px")
          .style("top", event.pageY - 40 + "px");
      })
      .on("mouseout", function () {
        tooltip.style("opacity", 0);
        d3.select(this).classed("active", false);
      });

    const legendColors = 8;
    const step = (maxTemp - minTemp) / legendColors;
    const thresholds = d3.range(minTemp, maxTemp, step);

    const legendScale = d3
      .scaleLinear()
      .domain([minTemp, maxTemp])
      .range([0, 300]);

    const legend = svg
      .append("g")
      .attr("id", "legend")
      .attr("transform", `translate(${padding}, ${h - 40})`);

    legend
      .selectAll("rect")
      .data(thresholds)
      .join("rect")
      .attr("x", (d) => legendScale(d))
      .attr("y", 0)
      .attr("width", legendScale(thresholds[1]) - legendScale(thresholds[0]))
      .attr("height", 20)
      .attr("fill", (d) => colorScale(d));

    const legendAxis = d3
      .axisBottom(legendScale)
      .tickValues(thresholds)
      .tickFormat(d3.format(".1f"));

    legend.append("g").attr("transform", "translate(0,20)").call(legendAxis);
  });
