#This is the MadLib activity
# let the user know what's going on
import time
import random

def print_fancy_title(text, style="normal"):
    """Print text in different visual styles"""
    if style == "bold":
        print("=" * 50)
        print(f"  {text.upper()}")
        print("=" * 50)
    elif style == "fancy":
        print("╔" + "═" * 48 + "╗")
        print(f"║  {text.center(44)}  ║")
        print("╚" + "═" * 48 + "╝")
    elif style == "ascii":
        ascii_art = """
  __  __       _ _     _       _     
 |  \/  |     | | |   (_)     | |    
 | \  / | __ _| | |    _  __ _| |__  
 | |\/| |/ _` | | |   | |/ _` | '_ \ 
 | |  | | (_| | | |   | | (_| | | | |
 |_|  |_|\__,_|_|_|   |_|\__,_|_| |_|
        """
        print(ascii_art)
    else:
        print(text)

def print_styled_text(text, style="normal"):
    """Print text with different styling"""
    if style == "italic":
        print(f"  {text}")
    elif style == "underline":
        print(f"__{text}__")
    elif style == "box":
        print("┌" + "─" * (len(text) + 4) + "┐")
        print(f"│  {text}  │")
        print("└" + "─" * (len(text) + 4) + "┘")
    elif style == "highlight":
        print(f"*** {text} ***")
    else:
        print(text)

# Display welcome message in different styles
print_fancy_title("Welcome to MadLibs!", "fancy")
print_styled_text("Answer the questions below to play.", "highlight")
print_styled_text("-----------------------------------", "normal")

# variables containing all of your story info
print_styled_text("Enter your favorite borough in NYC:", "italic")
favoriteBorough = input("> ")

print_styled_text("What is your favorite actor or actress?:", "italic")
favoriteActor = input("> ")

print_styled_text("Name your favorite singer:", "italic")
favoriteSinger = input("> ")

print_styled_text("Enter your favorite neighbourhood in NYC:", "italic")
favoriteNeighbourhood = input("> ")

print_styled_text("Which street do you like the best:", "italic")
favoriteStreet = input("> ")

print_styled_text("Your goto fastfood chain:", "italic")
favoriteFastFood = input("> ")

print_styled_text("What food do you love making?", "italic")
food = input("> ")

print_styled_text("What car do you wanna drive when you're rich?:", "italic")
car = input("> ")

# this is the story. it is made up of strings and variables.
# the \ at the end of each line let's the computer know our string is a long one
# (a whole paragraph!) and we want to continue more code on the next line. 
# play close attention to the syntax!

story = "Yeah, I'm out that" + " " + favoriteBorough + " " + ", now I'm down in Tribeca" \
"Right next to" + " " + favoriteActor + " " + ", but I'll be hood forever" \
"I'm the new" + " " + favoriteSinger + " " + ", and since I made it here" \
"I can make it anywhere, yeah, they love me everywhere" \
"I used to cop in" + " " + favoriteNeighbourhood + " " + ", hola, my Dominicanos" \
"Right there up on" + " " + favoriteStreet + " " + ", brought me back to that" + " " \
+ favoriteFastFood + "Took it to my stash spot, 560 State Street" \
"Catch me in the kitchen, like a Simmons whippin'" + " " \
+ food + "Cruisin' down 8th Street, off-white" + " " + car

# finally we print the story with different styling
print("\n" + "=" * 60)
print_styled_text("YOUR MADLIB STORY", "bold")
print("=" * 60)

# Print story in a fancy box
print_styled_text(story, "box")

print("\n" + "=" * 60)
print_styled_text("Thanks for playing!", "highlight")
print("=" * 60)