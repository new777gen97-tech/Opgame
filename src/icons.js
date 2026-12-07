import roblox from './assets/games/roblox.png'
import fortnite from './assets/games/fortnite.png'
import pubg from './assets/games/pubg.png'
import steam from './assets/games/steam.png'
import brawl from './assets/games/brawl.png'
import freefire from './assets/games/freefire.png'
import mlbb from './assets/games/mlbb.png'
import cs from './assets/games/cs.png'
import carparkingIc from './assets/games/carparking.png'
import eaIc from './assets/games/ea.png'
import standoffIc from './assets/games/standoff.png'
import genshinIc from './assets/games/genshin.png'
import clashIc from './assets/games/clash.png'
import cocIc from './assets/games/coc.png'
import discordIc from './assets/games/discord.png'
import minecraftIc from './assets/games/minecraft.png'
import gtaIc from './assets/games/gta.png'
import codG from './assets/games/cod.png'
import playstationG from './assets/games/playstation.png'
import wowG from './assets/games/wow.png'
import dotaG from './assets/games/dota.png'
import xboxG from './assets/games/xbox.png'
import telegramG from './assets/games/telegram.png'
import tiktokG from './assets/games/tiktok.png'
import bnPlayerok from './assets/banners/playerok.webp'
import bnGta from './assets/banners/gta.webp'
import bnRoblox from './assets/banners/roblox.webp'
import bnGenshin from './assets/banners/genshin.webp'
import bnPubg from './assets/banners/pubg.webp'
import bnMlbb from './assets/banners/mlbb.webp'

// Иконки игр: название → картинка (все одинаковые квадраты 160×160)
export const gameIcons = {
  'Roblox': roblox, 'Fortnite': fortnite, 'PUBG Mobile': pubg, 'PUBG': pubg, 'Steam': steam,
  'Brawl Stars': brawl, 'Free Fire': freefire, 'Mobile Legends': mlbb, 'Counter-Strike 2': cs,
  'Car Parking Multiplayer': carparkingIc, 'EA Sports': eaIc, 'Standoff 2': standoffIc, 'Genshin': genshinIc,
  'Clash Royale': clashIc, 'Clash of Clans': cocIc, 'Discord': discordIc, 'Minecraft': minecraftIc, 'GTA': gtaIc,
  'Call of Duty': codG, 'PlayStation': playstationG, 'World of Warcraft': wowG, 'Dota 2': dotaG,
  'Xbox': xboxG, 'Telegram': telegramG, 'TikTok': tiktokG,
}

// Цвет фона страницы игры подобран под её иконку
export const gameColors = {
  'Roblox':'#3559ff','Fortnite':'#2f9fe0','PUBG Mobile':'#348ec6','PUBG':'#348ec6','Steam':'#1b4f86','Brawl Stars':'#ecb804',
  'Free Fire':'#e8892c','Mobile Legends':'#375491','Counter-Strike 2':'#283a86','Car Parking Multiplayer':'#4a7fb0',
  'EA Sports':'#3062f5','Standoff 2':'#7ea020','Genshin':'#7a72b8','Clash Royale':'#2a9fd6','Clash of Clans':'#c27d1a','Discord':'#5c67f1',
  'Minecraft':'#6f8f2e','GTA':'#c94667','Call of Duty':'#b88a1a','PlayStation':'#0e47b0','World of Warcraft':'#1d4f91',
  'Dota 2':'#a3281b','Xbox':'#107c10','Telegram':'#2aa5e8','TikTok':'#fe2c55',
}

// Баннеры главной: картинка, описание, название игры для перехода
export const banners = [
  { src: bnRoblox, alt: 'Чёрная пятница в Roblox', game: 'Roblox' },
  { src: bnPlayerok, alt: 'Чёрная пятница — распродажа года', game: null },
  { src: bnGenshin, alt: 'Новые баннеры Genshin Impact', game: 'Genshin' },
  { src: bnGta, alt: 'GTA VI', game: 'GTA' },
  { src: bnPubg, alt: 'PUBG Mobile — новый Gilt', game: 'PUBG Mobile' },
  { src: bnMlbb, alt: 'Mobile Legends × SpongeBob', game: 'Mobile Legends' },
]
