europe <- subset(countries, continent == "Europe")

with(europe, {
  plot(gdp_per_capita, life_expectancy)
})
