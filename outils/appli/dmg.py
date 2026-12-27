# Réglages de la fenêtre du .dmg, lus par dmgbuild (pip install dmgbuild). Appelé par fabrique.mjs avec -D app=... -D ici=...
import os
files = [defines["app"]]
symlinks = {"Applications": "/Applications"}
format = "ULMO"
filesystem = "HFS+"
icon = os.path.join(defines["ici"], "icone.icns")
background = os.path.join(defines["ici"], "fond.png")  # fond@2x.png est pris en même temps
window_rect = ((200, 160), (680, 588))
default_view = "icon-view"
show_status_bar = show_tab_view = show_toolbar = show_pathbar = show_sidebar = False
icon_size = 112
text_size = 14
icon_locations = {"Plan blanc.app": (170, 118), "Applications": (510, 118)}
