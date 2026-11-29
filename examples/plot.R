europa <- subset(paises, continente == "Europa")

with(europa, {
  plot(pib_per_capita, esperanza_de_vida)
})
