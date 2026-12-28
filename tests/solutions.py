"""Reference solutions, used only to check that every question can be solved."""
def say_hello(): return "Hello, World!"
def add(a, b): return a + b
def double(n): return n * 2
def rectangle_area(width, height): return width * height
def greet(name): return f"Hi, {name}!"
def swap(a, b): return b, a
def to_int(text): return int(text)
def last_digit(n): return n % 10
def square(n): return n * n
def average(a, b): return (a + b) / 2
def minutes_to_seconds(minutes): return minutes * 60
def difference(a, b): return abs(a - b)
def share_sweets(sweets, children): return sweets // children, sweets % children
def celsius_to_fahrenheit(c): return c * 9 / 5 + 32
def is_even(n): return n % 2 == 0
def bigger(a, b): return a if a > b else b
def sign(n): return "positive" if n > 0 else "negative" if n < 0 else "zero"
def can_vote(age): return age >= 18
def grade(score): return "A" if score >= 90 else "B" if score >= 75 else "C" if score >= 50 else "F"
def fizzbuzz(n): return "FizzBuzz" if n % 15 == 0 else "Fizz" if n % 3 == 0 else "Buzz" if n % 5 == 0 else n
def is_leap_year(year): return (year % 4 == 0 and year % 100 != 0) or year % 400 == 0
def text_length(text): return len(text)
def shout(text): return text.upper() + "!"
def first_letter(word): return word[0]
def reverse_text(text): return text[::-1]
def count_vowels(text): return sum(c in "aeiou" for c in text.lower())
def is_palindrome(word): return word == word[::-1]
def word_count(sentence): return len(sentence.split())
def remove_spaces(text): return text.replace(" ", "")
def count_to(n): return list(range(1, n + 1))
def countdown(n): return list(range(n, 0, -1))
def sum_to(n): return sum(range(1, n + 1))
def factorial(n):
    result = 1
    for i in range(2, n + 1): result *= i
    return result
def times_table(n): return [n * i for i in range(1, 6)]
def sum_digits(n): return sum(int(d) for d in str(n))
def is_prime(n): return n > 1 and all(n % d for d in range(2, n))
def stars(n): return ["*" * i for i in range(1, n + 1)]
def first_and_last(items): return [items[0], items[-1]]
def total(numbers): return sum(numbers)
def largest(numbers): return max(numbers)
def only_even(numbers): return [n for n in numbers if n % 2 == 0]
def square_all(numbers): return [n * n for n in numbers]
def count_item(items, target): return items.count(target)
def remove_duplicates(items): return list(dict.fromkeys(items))
def second_largest(numbers): return sorted(numbers)[-2]
def get_price(prices, item): return prices.get(item, 0)
def make_person(name, age): return {"name": name, "age": age}
def has_key(data, key): return key in data
def total_price(prices): return sum(prices.values())
def count_letters(word): return {c: word.count(c) for c in word}
def flip(data): return {v: k for k, v in data.items()}
def best_student(scores): return max(scores, key=scores.get)
