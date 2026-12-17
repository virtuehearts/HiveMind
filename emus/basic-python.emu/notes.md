# Basic Python — 10 executable knowledge examples

## Hello world
Keywords: hello, world, print, message, display, output.
Template:
```python
print({{message}})
```
Default parameters: {"message":"Hello, world!"}
Expected stdout: "Hello, world!\n"

## Named greeting
Keywords: greet, greeting, name, welcome.
Template:
```python
name = {{name}}
print(f"Hello, {name}!")
```
Default parameters: {"name":"Mya"}
Expected stdout: "Hello, Mya!\n"

## Repeat a message
Keywords: repeat, loop, times, count, for.
Template:
```python
for _ in range({{count}}):
    print({{message}})
```
Default parameters: {"message":"Hello, world!","count":3}
Expected stdout: "Hello, world!\nHello, world!\nHello, world!\n"

## Add two integers
Keywords: add, sum, plus, calculate, addition.
Template:
```python
a = {{a}}
b = {{b}}
print(a + b)
```
Default parameters: {"a":2,"b":3}
Expected stdout: "5\n"

## Multiply two integers
Keywords: multiply, product, multiplication, times.
Template:
```python
a = {{a}}
b = {{b}}
print(a * b)
```
Default parameters: {"a":6,"b":7}
Expected stdout: "42\n"

## Even or odd
Keywords: even, odd, parity.
Template:
```python
n = {{n}}
print("even" if n % 2 == 0 else "odd")
```
Default parameters: {"n":8}
Expected stdout: "even\n"

## Celsius to Fahrenheit
Keywords: celsius, fahrenheit, temperature, convert.
Template:
```python
celsius = {{celsius}}
print(f"{celsius * 9 / 5 + 32:.1f}")
```
Default parameters: {"celsius":20}
Expected stdout: "68.0\n"

## Sum three list items
Keywords: list, total, sum, items, array.
Template:
```python
numbers = [{{a}}, {{b}}, {{c}}]
print(sum(numbers))
```
Default parameters: {"a":1,"b":2,"c":3}
Expected stdout: "6\n"

## Reverse text
Keywords: reverse, backwards, backward, string.
Template:
```python
text = {{text}}
print(text[::-1])
```
Default parameters: {"text":"HiveMind"}
Expected stdout: "dniMeviH\n"

## Calculate factorial
Keywords: factorial.
Template:
```python
result = 1
for n in range(2, {{n}} + 1):
    result *= n
print(result)
```
Default parameters: {"n":5}
Expected stdout: "120\n"
