#!/usr/bin/env python3
"""Add Ark Nova-specific vocabulary to the aggregate per-game analyzer."""
import re
import analyze_bgg_game as base

ARK_TOPICS = {
    "association_board": r"\b(?:association (?:board|action|workers?)|partner zoos?|universities|conservation projects?)\b",
    "card_display": r"\b(?:card (?:market|display|row|conveyor(?: belt)?)|cards? in the (?:display|market)|snip(?:e|ing) cards?|open display)\b",
    "break_timing": r"\b(?:coffee breaks?|break (?:track|token|timing|mechanic)|trigger(?:s|ed|ing)? (?:the |a )?break|rush(?:es|ed|ing)? (?:the |a )?break|forced break)\b",
    "race_and_finish": r"\b(?:sudden(?:ly)? (?:end|ending)|abrupt(?:ly)? (?:end|ending|ends)|trigger(?:s|ed|ing)? (?:the )?end(?:game| of the game)|cross(?:ing|ed|es)? (?:tracks|scores)|"
                       r"race (?:to (?:the end|finish)|against (?:the clock|opponents))|endgame trigger)\b",
    "deck_variance": r"\b(?:luck of the draw|draw luck|(?:huge|massive|bloated|large) (?:deck|card pool)|"
                     r"too many cards|(?:never|couldn.t) draw|hard to draw|too random|luck[- ]dependent)\b",
    "independent_zoo": r"\b(?:multiplayer solitaire|multi-player solitaire|each player (?:has|builds|is building) (?:their|a|his|her) own|"
                       r"(?:building|build) (?:your|my|our) own zoo|personal (?:zoo|board|puzzle)|own little (?:zoo|puzzle)|parallel play)\b",
    "action_card_system": r"\b(?:action cards?|action card (?:row|cycling)|sliding (?:action )?cards|"
                          r"(?:strength|power|position|order) of (?:your |the )?action cards|upgrad(?:e|ing) (?:an |your )?action cards?)\b",
    "duration_player_count": r"\b(?:downtime|drag(?:s|ging|ged)? (?:at|with) (?:four|4)|(?:at|with) (?:four|4) (?:players|people).{0,30}(?:long|slow)|"
                             r"too long|(?:three|3|four|4)[- ]hours?|overstays (?:its|the) welcome|player count)\b",
}

if __name__ == "__main__":
    # Generic tags stay comparable across games; Brass-only tags do not belong here.
    for name in ("beer_mechanic", "scarcity_or_supply"):
        base.COMPILED.pop(name, None)
    base.COMPILED.update({name: re.compile(pattern, re.I) for name, pattern in ARK_TOPICS.items()})
    base.main()
