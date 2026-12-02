library(shiny)

ui <- fluidPage(
  titlePanel("Iris petal lengths"),
  sliderInput("bins", "Histogram bins",
              min = 3, max = 20, value = 8),
  plotOutput("histogram")
)

server <- function(input, output, session) {
  output$histogram <- renderPlot({
    lengths <- iris$Petal.Length
    breaks <- seq(min(lengths), max(lengths),
                  length.out = input$bins + 1)
    hist(lengths, breaks = breaks,
         main = NULL, xlab = "Petal length (cm)")
  })
}

shinyApp(ui, server)
