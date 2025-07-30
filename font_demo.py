import tkinter as tk
from tkinter import ttk
import random

class FontDemo:
    def __init__(self, root):
        self.root = root
        self.root.title("Font Display Demo")
        self.root.geometry("800x600")
        
        # Available fonts (system fonts that are commonly available)
        self.fonts = [
            ("Arial", "Arial"),
            ("Times New Roman", "Times New Roman"),
            ("Courier New", "Courier New"),
            ("Georgia", "Georgia"),
            ("Verdana", "Verdana"),
            ("Comic Sans MS", "Comic Sans MS"),
            ("Impact", "Impact"),
            ("Tahoma", "Tahoma"),
            ("Trebuchet MS", "Trebuchet MS"),
            ("Lucida Console", "Lucida Console")
        ]
        
        self.current_font = 0
        self.setup_ui()
        
    def setup_ui(self):
        # Main frame
        main_frame = ttk.Frame(self.root, padding="10")
        main_frame.grid(row=0, column=0, sticky=(tk.W, tk.E, tk.N, tk.S))
        
        # Title
        title_label = ttk.Label(main_frame, text="Font Display Demo", 
                               font=("Arial", 16, "bold"))
        title_label.grid(row=0, column=0, columnspan=2, pady=(0, 20))
        
        # Text display area
        self.text_display = tk.Text(main_frame, height=15, width=70, 
                                   font=("Arial", 12), wrap=tk.WORD)
        self.text_display.grid(row=1, column=0, columnspan=2, pady=(0, 20))
        
        # Control buttons
        button_frame = ttk.Frame(main_frame)
        button_frame.grid(row=2, column=0, columnspan=2, pady=(0, 10))
        
        ttk.Button(button_frame, text="Next Font", 
                  command=self.next_font).grid(row=0, column=0, padx=(0, 10))
        ttk.Button(button_frame, text="Random Font", 
                  command=self.random_font).grid(row=0, column=1, padx=(0, 10))
        ttk.Button(button_frame, text="Show All Fonts", 
                  command=self.show_all_fonts).grid(row=0, column=2)
        
        # Font info label
        self.font_info = ttk.Label(main_frame, text="", font=("Arial", 10))
        self.font_info.grid(row=3, column=0, columnspan=2)
        
        # Initial display
        self.update_display()
        
    def next_font(self):
        self.current_font = (self.current_font + 1) % len(self.fonts)
        self.update_display()
        
    def random_font(self):
        self.current_font = random.randint(0, len(self.fonts) - 1)
        self.update_display()
        
    def show_all_fonts(self):
        self.text_display.delete(1.0, tk.END)
        sample_text = "The quick brown fox jumps over the lazy dog. 0123456789"
        
        for i, (font_name, font_family) in enumerate(self.fonts):
            try:
                # Try to use the font
                self.text_display.insert(tk.END, f"{font_name}:\n", f"font_{i}")
                self.text_display.insert(tk.END, f"{sample_text}\n\n", f"font_{i}")
                
                # Configure the tag with the font
                self.text_display.tag_configure(f"font_{i}", 
                                              font=(font_family, 12))
            except tk.TkError:
                # If font is not available, use default
                self.text_display.insert(tk.END, f"{font_name} (not available):\n", f"font_{i}")
                self.text_display.insert(tk.END, f"{sample_text}\n\n", f"font_{i}")
                self.text_display.tag_configure(f"font_{i}", font=("Arial", 12))
        
        self.font_info.config(text="Showing all available fonts")
        
    def update_display(self):
        font_name, font_family = self.fonts[self.current_font]
        
        # Clear display
        self.text_display.delete(1.0, tk.END)
        
        # Sample texts in different styles
        texts = [
            "This is a sample text in " + font_name,
            "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
            "abcdefghijklmnopqrstuvwxyz",
            "0123456789",
            "!@#$%^&*()_+-=[]{}|;':\",./<>?",
            "The quick brown fox jumps over the lazy dog.",
            "Pack my box with five dozen liquor jugs.",
            "How vexingly quick daft zebras jump!"
        ]
        
        try:
            # Try to use the selected font
            for text in texts:
                self.text_display.insert(tk.END, text + "\n", "current_font")
            
            self.text_display.tag_configure("current_font", 
                                          font=(font_family, 14))
            self.font_info.config(text=f"Current Font: {font_name}")
            
        except tk.TkError:
            # If font is not available, use default
            for text in texts:
                self.text_display.insert(tk.END, text + "\n", "current_font")
            
            self.text_display.tag_configure("current_font", font=("Arial", 14))
            self.font_info.config(text=f"Current Font: {font_name} (using Arial as fallback)")

def main():
    root = tk.Tk()
    app = FontDemo(root)
    root.mainloop()

if __name__ == "__main__":
    main()