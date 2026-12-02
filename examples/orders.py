units = [3, 5, 2]
prices = [18, 12, 25]

sales = [qty * price for qty, price in zip(units, prices)]
print(sum(sales))
