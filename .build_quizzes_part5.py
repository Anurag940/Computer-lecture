#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import json, os

WORK = "/storage/emulated/0/Android/data/com.androidharness.app/files/workspace"

def mc(q, opts, ans, expl):
    return {"q": q, "o": opts, "a": ans, "e": expl, "img": None}

quizzes = {}

# ===========================================================================
# QUIZ 7 — TEST GK 15 (Q86-Q120 verified questions)
# ===========================================================================
q7 = [
    mc("Which Article of the Indian Constitution deals with the Power of President to promulgate Ordinances during recess of Parliament?",
       ["Article 52", "Article 54", "Article 60", "Article 123"], 3,
       "Article 123 deals with President's power to promulgate Ordinances."),
    mc("What has been gross foreign direct investment (FDI) inflows in India since April 2000?",
       ["230 Billion Dollars", "460 Billion Dollars", "880 Billion Dollars", "1 Trillion Dollars"], 3,
       "Gross FDI inflows since April 2000 = 1 Trillion Dollars."),
    mc("The Doab region in the Great Indian Plains refers to the land lying between which two rivers?",
       ["Area between Ganga and Yamuna rivers", "Area between Mahanadi and Godavari rivers",
        "Area between Krishna and Penna rivers", "Area between Cauvery and Periyar rivers"], 0,
       "Doab = land between Ganga and Yamuna rivers."),
    mc("Which of the following is the primary reason for the formation of saline lakes in the Great Indian Desert?",
       ["High evaporation rates and low water inflow", "Constant river flooding",
        "Glacial meltwater accumulation", "Heavy monsoonal rainfall"], 0,
       "Saline lakes form due to high evaporation and low water inflow."),
    mc("How long did the Salt March take to reach the seashore from Sabarmati?",
       ["One week", "Two weeks", "Twenty days", "Twenty-four days"], 3,
       "Salt March took twenty-four days."),
    mc("Inderkilla National Park is located in which district of Himachal Pradesh?",
       ["Sirmaur", "Kangra", "Kullu", "Hamirpur"], 2,
       "Inderkilla National Park is in Kullu district."),
    mc("Which community in Himachal Pradesh is known for transhumance, moving with their herds seasonally?",
       ["Gaddis", "Rajputs", "Kinnauris", "Brahmins"], 0,
       "Gaddis community is known for transhumance."),
    mc("In which year was the Panchayati Raj system in Himachal Pradesh established in statutory form?",
       ["1953", "1954", "1955", "1956"], 1,
       "Panchayati Raj system established in statutory form in 1954."),
    mc("As of January 2026, how many administrative divisions does Himachal Pradesh have?",
       ["2", "3", "5", "10"], 1,
       "HP has 3 administrative divisions."),
    mc("As highlighted in HP Economic Survey 2024-25, what was the approximate Worker Population Ratio (WPR) for all ages in HP in 2023-24?",
       ["57.20%", "44.20%", "67.20%", "38.20%"], 0,
       "WPR was approximately 57.20%."),
    mc("In February 2026, the Vice President of India released the coffee table book 'Atal Bihari Vajpayee: The Eternal Statesman'. Who is the author?",
       ["Prem Prakash", "Kiran Desai", "Shashi Tharoor", "Vijay Goel"], 3,
       "Vijay Goel is the author."),
    mc("Which country won the ICC Under-19 Men's Cricket World Cup 2026 title for a record sixth time?",
       ["India", "Pakistan", "Nepal", "Sri Lanka"], 0,
       "India won the ICC Under-19 Men's Cricket World Cup 2026."),
    mc("Scientists identified a completely new genus and species of a tiny crustacean in 2026 at which location?",
       ["Chilika Lake", "Gulf of Mannar", "Kavaratti Lagoon", "Sundarbans"], 2,
       "New genus and species of crustacean identified at Kavaratti Lagoon."),
    mc("Who were the top European Union leaders invited as chief guests for India's 77th Republic Day celebrations?",
       ["Emmanuel Macron and Olaf Scholz", "Ursula von der Leyen and António Costa",
        "Charles Michel and Roberta Metsola", "Pedro Sánchez and Kaja Kallas"], 1,
       "Ursula von der Leyen and António Costa were invited as chief guests."),
    mc("At which location was the Indian Navy-Sri Lanka Navy Maritime Exercise SLINEX-2025 conducted?",
       ["Visakhapatnam, India", "Colombo, Sri Lanka", "Chennai, India", "Trincomalee, Sri Lanka"], 1,
       "SLINEX-2025 was conducted at Colombo, Sri Lanka."),
    mc("Which part of the respiratory system is known as the 'sound box'?",
       ["Pharynx", "Larynx", "Bronchi", "Nasal chamber"], 1,
       "Larynx is known as the sound box."),
    mc("What genetic condition results from the presence of an extra chromosome 21?",
       ["Down's syndrome", "Turner's syndrome", "Klinefelter's syndrome", "Haemophilia"], 0,
       "Down's syndrome results from extra chromosome 21."),
    mc("Which of the following is used as support for chromatographic materials?",
       ["Silica gel", "Titanium oxide", "Borax", "Calcium carbonate"], 0,
       "Silica gel is used as support for chromatographic materials."),
    mc("Unit of rate constant for first-order reaction ______.",
       ["mol/L·s", "s⁻¹", "mol/L", "L/mol·s"], 1,
       "Unit of rate constant for first-order reaction is s⁻¹."),
    mc("The heat capacity of a substance is the ratio of ______.",
       ["Change in temperature to heat supplied", "Heat supplied to change in temperature",
        "Change in internal energy to change in temperature",
        "Change in temperature to change in internal energy"], 1,
       "Heat capacity = heat supplied / change in temperature."),
    mc("Seven people, B, R, A, K, E, G and S are sitting in a row, facing north. Only two people sit to the left of B. Only three people sit between B and R. Only one person sits between R and S. E sits to the immediate left of A. G is not an immediate neighbor of R. How many people sit to the right of K?",
       ["One", "Two", "Three", "Four"], 0,
       "One person sits to the right of K."),
    mc("The position(s) of how many letters will remain unchanged if each of the letters in the word ONAGERS is arranged in the English alphabetical order?",
       ["Four", "Three", "Two", "One"], 2,
       "ONAGERS → AEGNORS. Letters G, N remain unchanged = 2 letters."),
    mc("In a code language, 'SUMMER' is coded as PSLNGU and 'WINTER' is coded as TGMUGU. How will 'AUTUMN' be coded?",
       ["XQSLKB", "WPSLKA", "VQSKKA", "XSSVOQ"], 3,
       "Following the pattern, AUTUMN → XSSVOQ."),
    mc("Complete the sentence: The movie, despite its star-studded cast, turned out to be ___ boring that I almost fell asleep halfway through.",
       ["that", "so", "very", "too"], 1,
       "Correct word is 'so'."),
    mc("Which phrase can best replace the underlined segment? After losing the game, the team had to face the music for their poor performance.",
       ["make excuses", "accept the consequences", "celebrate the outcome", "ignore the result"], 1,
       "“Face the music” = accept the consequences."),
    mc("कल पिताजी और माँ बाजार ....।",
       ["जाऊंगा", "जाएँगे", "जायेगा", "जायेगी"], 1,
       "सही उत्तर है 'जाएँगे'।"),
    mc("निम्नलिखित वाक्य के किस भाग में त्रुटि है? मोहन के घर की लड़कियाँ सुसील हैं।",
       ["मोहन के", "घर की", "लड़कियाँ", "सुसील हैं"], 3,
       "शब्द 'सुसील' गलत है, सही है 'सुशील'।"),
    mc("'घिग्घी बँधना' मुहावरे का अर्थ क्या है?",
       ["स्पष्ट बोल ना सकना", "बहुत शोभा होना", "खूब मरम्मत करना", "निश्चित हो जाना"], 0,
       "‘घिग्घी बँधना’ का अर्थ है स्पष्ट बोल ना सकना।"),
]

quizzes["quiz7_gk15"] = {"title": "General Knowledge — Set 7 (TEST GK 15)", "subtitle": "35 Verified Questions from TEST GK 15.pdf", "questions": q7}
print(f"quiz7_gk15: {len(q7)} questions")

# Save
with open(os.path.join(WORK, "quizzes.json"), "w", encoding="utf-8") as f:
    json.dump(quizzes, f, ensure_ascii=False, indent=2)
print("Saved quiz7_gk15.")
print(f"Total quizzes: {len(quizzes)}")
total = sum(len(v['questions']) for v in quizzes.values())
print(f"Total questions: {total}")
for k, v in quizzes.items():
    print(f"  {k}: {len(v['questions'])} questions")
