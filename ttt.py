from tkinter import *
import random

def next_turn(row,column):
    
    global player  #available to use for every function
    
    if buttons[row][column]['text'] == "" and check_winner() is False:

        if player == players[0]:

            buttons[row][column]['text']=player

            if check_winner() is False:
               player = players[1]
               label.config(text=(players[1]+"'s Turn"))

            elif check_winner() is True:
               label.config(text=(players[0]+" Wins"))

            elif check_winner() == "Tie":
               label.config(text="Tie!")

        else:

           buttons[row][column]['text']=player

           if check_winner() is False:
               player = players[0]
               label.config(text=(players[0]+"'s Turn"))

           elif check_winner() is True:
               label.config(text=(players[1]+" Wins"))

           elif check_winner() == "Tie":
               label.config(text="Tie!")
           
                         
#checks the winner on horizontal, vertical and diagonals conditions                         
def check_winner():

    #for horizonal winning condition

    for row in range(3):
        if buttons[row][0]['text'] == buttons[row][1]['text']==buttons[row][2]['text']!="":
            buttons[row][0].config(bg="green")
            buttons[row][1].config(bg="green")
            buttons[row][2].config(bg="green")
            return True
    
    #for vertical winning condition

    for column in range(3):
        if buttons[0][column]['text'] == buttons[1][column]['text']==buttons[2][column]['text']!="":
            buttons[0][column].config(bg="green")
            buttons[1][column].config(bg="green")
            buttons[2][column].config(bg="green")
            return True
        
    #along the major diagonal

    if buttons[0][0]['text'] == buttons[1][1]['text'] == buttons[2][2]['text'] != "":
        buttons[0][0].config(bg="green")
        buttons[1][1].config(bg="green")
        buttons[2][2].config(bg="green")
        return True
    
    #along the other diagonal

    elif buttons[0][2]['text'] == buttons[1][1]['text'] == buttons[2][0]['text'] != "":
        buttons[0][2].config(bg="green")
        buttons[1][1].config(bg="green")
        buttons[2][0].config(bg="green")
        return True
    
    #checking for empty spaces

    elif empty_spaces() is False:
        for row in range(3):
            for column in range(3):
                buttons[row][column].config(bg="red")  
        return "Tie"
    else:
        return False      
            


def empty_spaces():
    spaces = 9 #local variable
    for row in range(3):
        for column in range(3):
            if buttons[row][column]['text'] != "":
                spaces -=1
    if spaces == 0:
        return False
    else:
        return True
             
    
def new_game():
    global player
    player = random.choice(players)

    label.config(text=player+"'s Turn")

    for row in range (3):
        for column in range (3):
            buttons[row][column].config(text="",bg="light pink")


#setting up window
window=Tk()
window.title("Tic Tac Toe") #window's title

# decide the players

players=["X" ,"O"]
player=random.choice(players)
buttons=[[0,0,0],
         [0,0,0],
         [0,0,0]]

#text to be displayed on the window 
label= Label(text=player+"'s Turn",font=("Consolas,40"))
label.pack(side="top")


#creating a reset button
reset_button=Button(text="restart",font=("Consolas,20"),command=new_game,bg="sky blue")
reset_button.pack(side="top")


frame=Frame(window)
frame.pack()

#specifications for the grid/game board
for row in range (3):
    for column in range (3):
        buttons[row][column]=Button(frame,text="",font=("Consolas,40"),width=4,height=2,bg="light pink",command=lambda row=row ,
                                    column=column: next_turn(row,column))
        buttons[row][column].grid(row=row,column=column)



window.mainloop()