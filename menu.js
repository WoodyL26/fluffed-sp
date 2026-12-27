/* =====================================================================
   FLUFFED MENU — edit this file to change the menu.

   - Change a price:     edit the number after  price:
   - Mark sold out:      add  soldOut: true,   to the item  (or  soldOut: "Temporarily unavailable",  for your own wording)
   - Hide an item:       add  hidden: true,    to the item
   - Photo:              put the photo in /images and set  img: "name.jpg"
                         imgIced: "name.jpg" is an extra photo shown when the customer picks Iced
   - Options (add-ons):  listed in OPTIONS below, linked by name in  options: [...]
   - Takeaway box fee:   boxFee: 2.5  on a category adds RM2.50 per item (waffles)
   - New / seasonal:     add  tags: ["New"]  or  tags: ["Seasonal"]  — the item gets a badge
                         and also shows in the "New & Seasonal" row at the top
   - Start / end date:   add  from: "2026-12-20"  and/or  until: "2027-01-05"  to an item.
                         It only shows between those dates (Malaysia time, both days included).
   - News banner:        edit NEWS below (each message can have its own from / until)
   - Dine-in only item:  add  dineIn: true  — shown on the menu, but customers can't order it here
   - Shuffle by flavour: add  shuffleBy: "Flavour"  — the blind box treats each flavour as its own pick
                         (used on Teabag Tea). Works even without a photo (shows the logo).
   - Whole cake:         add  wholeCake: true  — it moves to the cake page (cakes.html). Each cake asks for
                         postcard message, candles, knife, birthday tag and its own collection date / time
                         (preorderDays: 2 = earliest pickup in 2 days)
   - Pick exactly N:     on a "many" option group add  pick: 2  (e.g. choose 2 cookie flavours)

   Save the file on GitHub and the website updates in about 1 minute.
   ===================================================================== */

const SHOP = {
  name: "Fluffed Café & Dessert Bar",
  branch: "Sri Petaling",
  whatsapp: "60162361668",          // cashier WhatsApp: country code 60, no + or dashes
  phoneDisplay: "016-236 1668",
  email: "manisankita88@gmail.com",
  address: "No. 8, Jalan Radin Bagus 8, Bandar Baru Sri Petaling, 57000 Kuala Lumpur",
  hours: { open: "12:30", lastOrder: "22:15", close: "22:30" },  // every day, 24-hour clock
  hoursText: "Every day, 12:30pm – 10:30pm (last call 10:15pm)",
  boxFeeLabel: "Takeaway box fee",
};

/* ---------- News banner (top of the page) ----------
   One line per message. Delete a line to remove it, or let "until" hide it.
   from / until are optional dates "YYYY-MM-DD" (both days included).
   link is optional: a section id (e.g. "christmas") — tapping the banner jumps there.
   page is optional: "menu" (default, café menu only), "cakes" (cake page only) or "both".  */
const NEWS = [
  { text: "🎄 Christmas specials are here! Mon Cheri waffle, Velvet Cherry cake & Festive Cookies Gift Box — 1 to 31 Dec, while stocks last.", link: "christmas", from: "2026-12-01", until: "2026-12-31" },
];

/* Row of photo cards at the top for items tagged "Christmas", "Seasonal" or "New".
   SHOW_HIGHLIGHT_ROW: true = show it, false = hide it (the badges still show on the menu).
   HIGHLIGHT_TITLE: its title; "" = automatic (What’s New / Seasonal Specials).            */
const SHOW_HIGHLIGHT_ROW = false;
const HIGHLIGHT_TITLE = "🎄 Christmas Specials";

/* Look-only menu (menu.html, opened by the QR in the café): section ids that are NOT shown there.
   The banner never shows there. A section can have its own  viewNote: "..."  used there instead of note. */
const VIEW_HIDE = ["christmas", "wholecakes"];
/* Price note on the look-only menu: under the logo and on every item. "" = no note. */
const VIEW_NOTE = "Dine-in: + 10% service charge on prices shown";

/* Blind box: "Can't decide? Let Fluffed pick!" button at the top of the café menu.
   Each mood lists the menu sections (ids) it picks from. "Surprise me" picks one food + one drink.
   It never picks: Christmas / Seasonal items, whole cakes, dine-in only, sold out, or items without a photo.
   Set BLIND_BOX = null to hide the button.                                                            */
const BLIND_BOX = {
  sweet:  ["waffles", "icecream", "cakes", "cookies", "granola"],
  savory: ["brunch", "savory", "pasta", "burgers", "bites"],
  drink:  ["coffee", "matcha", "tea", "noncoffee", "soda", "frappe", "smoothie"],
  // the food half of "Surprise me" (1 food + 1 drink): no ice cream or cookies
  food:   ["waffles", "cakes", "granola", "brunch", "savory", "pasta", "burgers", "bites"],
};

/* ---------- Option groups (shared by many items) ----------
   type "one"  = customer picks exactly one (first choice is the default)
   type "many" = customer can tick any number (optional)                    */
const OPTIONS = {
  temp: { name: "Hot or iced", type: "one", choices: [
    { name: "Hot", price: 0 }, { name: "Iced", price: 1 } ] },

  dip: { name: "Dip for fries", type: "one", choices: [
    { name: "Sriracha mayo", price: 0 }, { name: "Ranch dip", price: 0 } ] },

  // Pasta: the first choice is the one picked at the start, so each dish starts on the pasta in its name
  spaghettiFirst: { name: "Choice of pasta", type: "one", choices: [
    { name: "Spaghetti", price: 0 }, { name: "Penne", price: 0 } ] },
  penneFirst: { name: "Choice of pasta", type: "one", choices: [
    { name: "Penne", price: 0 }, { name: "Spaghetti", price: 0 } ] },

  upsize: { name: "Upsize", type: "many", choices: [
    { name: "Upsize to full waffle", price: 3 } ] },

  // Hot food add-ons: 4 groups, folded behind one "Add-ons" button (fold).
  // Items use  options: ["hotAddons"]  to get all 4 groups.
  hotAddons: ["hotProteins", "hotSides", "hotDips", "hotIceCream"],
  hotProteins: { name: "Proteins", type: "many", fold: "Add-ons", choices: [
    { name: "Crispy beef bacon (55g)", price: 8 },
    { name: "Smoked duck (60g)", price: 5 },
    { name: "Smoked chicken sausage (1 pc)", price: 6 },
    { name: "Scrambled eggs (2 eggs)", price: 6 } ] },
  hotSides: { name: "Sides", type: "many", fold: "Add-ons", choices: [
    { name: "Sautéed mushrooms (40g)", price: 5 },
    { name: "House fries (120g)", price: 5 },
    { name: "Green salad with mango lime vinaigrette", short: "Green salad", price: 5 } ] },
  hotDips: { name: "Dips", type: "many", fold: "Add-ons", hint: "Extra portion · 50g", choices: [
    { name: "Sriracha mayo", short: "Extra sriracha mayo", price: 3 },
    { name: "Ranch dip", short: "Extra ranch dip", price: 3 },
    { name: "Honey butter sauce", short: "Extra honey butter sauce", price: 3 },
    { name: "Truffle dip", short: "Extra truffle dip", price: 4 },
    { name: "Tartar sauce", short: "Extra tartar sauce", price: 4 },
    { name: "Peruvian green sauce", short: "Extra Peruvian green sauce", price: 4 } ] },
  hotIceCream: { name: "Ice cream", type: "many", fold: "Add-ons", hint: "80g", choices: [
    { name: "Milk ice cream", price: 7 },
    { name: "Truffle ice cream", price: 9 } ] },

  waffleStyle: { name: "Waffle style", type: "one", choices: [
    { name: "Original – crispy outside, fluffy inside", short: "Original", price: 0 },
    { name: "Toasted – maximum crispiness", short: "Toasted", price: 0 } ] },

  // Waffle base: pick one flavour; mochi is a separate tick, so it can go with any flavour
  // (e.g. pandan + mochi = +RM4). Items use  options: ["waffleBase"]  to get both groups.
  waffleBase: ["waffleFlavour", "waffleMochi"],
  waffleFlavour: { name: "Waffle base", type: "one", choices: [
    { name: "As described", price: 0 },
    { name: "Charcoal waffle", price: 1 },
    { name: "Pandan waffle", price: 1 },
    { name: "Cocoa waffle", price: 1 } ] },
  waffleMochi: { name: "Mochi waffle", type: "many", hint: "Optional · goes with any base", choices: [
    { name: "Make it a mochi waffle", short: "Mochi waffle", price: 3 } ] },

  // Dessert waffle toppings: 4 groups, folded behind one "Toppings" button (fold).
  // Items use  options: ["waffleAddons"]  to get all 4 groups.
  waffleAddons: ["topFruits", "topSpreads", "topSauces", "topBits"],
  topFruits: { name: "Fruits", type: "many", fold: "Toppings", choices: [
    { name: "Fresh banana", price: 2 }, { name: "Strawberry slices", price: 3 },
    { name: "Fresh blueberries", price: 3 }, { name: "Mango cubes", price: 3 } ] },
  topSpreads: { name: "Spreads", type: "many", fold: "Toppings", choices: [
    { name: "Honey", price: 2 }, { name: "Maple syrup", price: 2 }, { name: "Salted caramel", price: 2 },
    { name: "Kaya", price: 2 }, { name: "Peanut butter", price: 2 }, { name: "French butter", price: 3 } ] },
  topSauces: { name: "Sauces", type: "many", fold: "Toppings", choices: [
    { name: "Nutella sauce", price: 3 }, { name: "Espresso sauce", price: 3 }, { name: "Strawberry compote", price: 3 },
    { name: "Blueberry compote", price: 3 }, { name: "Mango sauce", price: 3 }, { name: "Pistachio sauce", price: 5 } ] },
  topBits: { name: "Bits", type: "many", fold: "Toppings", choices: [
    { name: "Almond crumble", price: 3 }, { name: "Honeycomb bits", price: 3 },
    { name: "Peanut praline", price: 3 }, { name: "Kinako mochi", price: 3 } ] },

  coffeeExtras: { name: "Extras", type: "many", choices: [
    { name: "Extra shot", price: 3 },
    { name: "Oat milk", price: 1 } ] },

  shot: { name: "Extras", type: "many", choices: [ { name: "Extra shot", price: 3 } ] },

  // Drink preferences. quiet: true = starts on the first choice, which is not written in the order.
  // showIf: "Iced" = only shows after the customer picks Iced.
  sweet: { name: "Sweetness", type: "one", quiet: true, choices: [
    { name: "Normal", price: 0 }, { name: "Less sweet", price: 0 }, { name: "No sugar", price: 0 } ] },
  lessSweet: { name: "Sweetness", type: "one", quiet: true, choices: [
    { name: "Normal", price: 0 }, { name: "Less sweet", price: 0 } ] },
  ice: { name: "Ice", type: "one", quiet: true, choices: [
    { name: "Normal ice", price: 0 }, { name: "Less ice", price: 0 } ] },
  iceIfIced: { name: "Ice", type: "one", quiet: true, showIf: "Iced", choices: [
    { name: "Normal ice", price: 0 }, { name: "Less ice", price: 0 } ] },
  oatMilk: { name: "Extras", type: "many", choices: [ { name: "Oat milk", price: 1 } ] },
  // Matcha & Hojicha Latte: an espresso shot (coffee), not more matcha
  teaLatteExtras: { name: "Extras", type: "many", choices: [
    { name: "Espresso shot", price: 3 }, { name: "Oat milk", price: 1 } ] },
};

/* Ice cream size. Pints get the bundle promo automatically (2 pints 10% off, 3+ pints 20% off). */
function scoop(single, pint) {
  return { name: "Size", type: "one", choices: [
    { name: "Single scoop", price: 0 },
    { name: "Pint", price: pint - single, pint: true } ] };
}

/* Whole cake sizes: give the 5", 7.5" and 10" prices. */
function whole(p5, p75, p10) {
  return { name: "Size", type: "one", choices: [
    { name: "5″ whole cake (serves 3–5)", price: 0, size: true },
    { name: "7.5″ whole cake (serves 6–8)", price: p75 - p5, size: true },
    { name: "10″ whole cake (serves 10–15)", price: p10 - p5, size: true } ] };
}

/* ---------- The menu ---------- */
const MENU = [
  /* Christmas 2026 — every item here has from / until, so they disappear by themselves after 31 Dec. */
  { id: "christmas", name: "Christmas Specials",
    note: "Available 1 – 31 December 2026, while stocks last.",
    items: [
    { id: "mon-cheri", name: "Mon Cheri Festive Waffle", price: 36, dineIn: true, img: "mon-cheri.jpg",
      tags: ["Christmas", "Dine-in only"], from: "2026-12-01", until: "2026-12-31",
      desc: "Inspired by the French classic Black Forest gâteau, fall in love with the bittersweet indulgence of dark chocolate & luscious dark cherry compote. This year, we use a chocolate with a higher cacao content & pair it with a creamy Hokkaido milk ice cream to make it less sweet. Finished with an adorable strawberry Santa & Christmas tree sablé for a little festive magic!\nDark chocolate dipped waffle • Hokkaido milk ice cream • Dark cherry compote • 70% chocolate cremeux • Christmas tree sablé • Fresh strawberries" },
    { id: "velvet-cherry", name: "Velvet Cherry", price: 190, img: "velvet-cherry.jpg",
      tags: ["Christmas", "Pre-order 2 days"], from: "2026-12-01", until: "2026-12-31",
      wholeCake: true, preorderDays: 2, size: "7″ oval (8–10 pax)",
      desc: "Dressed in elegant burgundy and touches of gold, our Christmas centrepiece brings together rich chocolate and fruity goodness in every bite.\nMoist chocolate cake • 64% chocolate cremeux • Dark cherry compote • White chocolate hazelnut praline • Fresh cherries, grapes & plums • Golden chocolate baubles\n7″ oval-shaped cake, perfect for sharing with 8–10 pax. Min. 2 days pre-order." },
    { id: "festive-cookie-box", name: "Festive Cookies Gift Box", price: 68, img: "cookie-gift-box.jpg",
      tags: ["Christmas", "Limited 200 sets"], from: "2026-12-01", until: "2026-12-31",
      desc: "Our homemade butter cookies, beautifully packed in an adorable Christmas house gift box. 2 jars of festive cookies — choose a flavour for each jar (same flavour twice is fine).\nLimited to 200 sets only, while stocks last.",
      options: [1, 2].map((n) => ({ name: `Jar ${n} flavour`, type: "one", choices: [
        { name: "Cranberry Almond (Christmas exclusive)", short: `Jar ${n}: Cranberry Almond`, price: 0 },
        { name: "Signature Chocolate Pecan", short: `Jar ${n}: Signature Chocolate Pecan`, price: 0 },
        { name: "Espresso Crunch", short: `Jar ${n}: Espresso Crunch`, price: 0 } ] })) },
  ]},

  { id: "brunch", name: "All Day Brunch", items: [
    { id: "mushroom-fluffin", name: "Mushroom & Egg Fluffin", price: 22, img: "mushroom-fluffin.jpg",
      allergens: "egg, dairy", desc: "Toasted English muffin, scrambled egg, sautéed mushroom, cheddar cheese, green salad, tater tots.", options: ["hotAddons"] },
    { id: "maple-bacon-fluffin", name: "Maple Bacon Fluffin", price: 25, img: "maple-bacon-fluffin.jpg",
      allergens: "egg, dairy", desc: "Toasted English muffin, scrambled egg, maple glazed beef bacon, cheddar cheese, green salad, tater tots.", options: ["hotAddons"] },
    { id: "shrimp-fluffin", name: "Shrimps & Eggs Fluffin", price: 25, img: "shrimp-fluffin.jpg",
      allergens: "egg, dairy, prawn", desc: "Toasted English muffin, scrambled egg, spicy mayo shrimps, cheddar cheese, green salad, tater tots.", options: ["hotAddons"] },
    { id: "salad-chicken", name: "Peruvian Green Salad with Crispy Chicken", price: 27, img: "salad-chicken.jpg",
      desc: "Mixed salad leaves with mango lime vinaigrette, fresh fruits, chopped crispy chicken & Peruvian green sauce.", options: ["hotAddons"] },
    { id: "salad-corn", name: "Peruvian Green Salad with Corn Fritters", price: 24, img: "salad-corn.jpg", tags: ["Vegetarian"],
      desc: "Mixed salad leaves with mango lime vinaigrette, fresh fruits, crispy corn fritters & Peruvian green sauce.", options: ["hotAddons"] },
  ]},

  { id: "granola", name: "Granola Bowls", items: [
    { id: "mighty-monkey", name: "Mighty Monkey Granola Bowl", price: 22, img: "mighty-monkey.jpg",
      allergens: "dairy, oat, peanut, pecan", desc: "Banana, dark chocolate, brownie cubes, peanut butter, Greek yogurt, pecan granola & chia seed pudding." },
    { id: "sunshine-bowl", name: "Sunshine Granola Bowl", price: 22, img: "sunshine-bowl.jpg",
      allergens: "dairy, oat, pecan", desc: "Mango, blueberries, passionfruit, Greek yogurt, pecan granola & chia seed pudding." },
    { id: "red-ruby", name: "Red Ruby Granola Bowl", price: 24, img: "red-ruby.jpg",
      allergens: "dairy, oat, pecan", desc: "Strawberries, blueberries, red apple, strawberry compote, Greek yogurt, pecan granola & chia seed pudding." },
  ]},

  { id: "savory", name: "Savory Waffles", boxFee: 2.5, items: [
    { id: "big-breakfast", name: "Fluffed Big Breakfast", price: 38, img: "big-breakfast.jpg",
      allergens: "egg, dairy", desc: "Savory waffle, scrambled egg, choice of beef bacon or smoked chicken sausage, sautéed mushroom, green salad, tater tots, baked beans.",
      options: [{ name: "Choice of", type: "one", choices: [{ name: "Crispy beef bacon", price: 0 }, { name: "Smoked chicken sausage", price: 0, img: "big-breakfast-sausage.jpg" }] }, "upsize", "hotAddons"] },
    { id: "honey-butter-waffle", name: "Honey Butter Fried Chicken Waffle", price: 33, img: "honey-butter-waffle.jpg",
      allergens: "egg, dairy", desc: "Savory waffle, honey butter fried chicken, green salad, fries with choice of sriracha mayo or ranch dip.",
      options: [{ name: "Milk ice cream", type: "one", choices: [{ name: "Without milk ice cream", price: 0 }, { name: "With milk ice cream", price: 3 }] }, "dip", "upsize", "hotAddons"] },
    { id: "spicy-waffle", name: "Hot ’n’ Spicy Fried Chicken Waffle", price: 34, img: "spicy-waffle.jpg", tags: ["Spicy"],
      allergens: "egg, dairy", desc: "Savory waffle, Nashville hot ’n’ spicy fried chicken, green salad, fries with choice of sriracha mayo or ranch dip.", options: ["dip", "upsize", "hotAddons"] },
    { id: "truffle-waffle", name: "Wild Truffle Fried Chicken Waffle", price: 34, img: "truffle-waffle.jpg",
      allergens: "egg, dairy", desc: "Savory waffle, fried chicken with truffle dip, green salad, fries with choice of sriracha mayo or ranch dip.",
      options: [{ name: "Truffle ice cream", type: "one", choices: [{ name: "Without truffle ice cream", price: 0 }, { name: "With truffle ice cream", price: 4 }] }, "dip", "upsize", "hotAddons"] },
    { id: "fish-waffle", name: "Fish ’n’ Chips Waffle", price: 34, img: "fish-waffle.jpg",
      allergens: "egg, dairy", desc: "Savory waffle, crispy light battered perch fillet, homemade tartar sauce, green salad, fries with choice of sriracha mayo or ranch dip.", options: ["dip", "upsize", "hotAddons"] },
    { id: "shrimp-waffle", name: "Spicy Mayo Shrimps Waffle", price: 36, img: "shrimp-waffle.jpg",
      allergens: "egg, dairy", desc: "Savory waffle, sriracha mayo crispy shrimps, scrambled egg, green salad, fries with choice of sriracha mayo or ranch dip.", options: ["dip", "upsize", "hotAddons"] },
  ]},

  { id: "pasta", name: "Pasta", items: [
    { id: "carbonara", name: "Duck Duck Carbonara", price: 32, img: "carbonara.jpg",
      allergens: "egg, dairy", desc: "Spaghetti, smoked duck slices, grated cheese, carbonara sauce (made with Grana Padano cheese, egg yolk, duck fat).", options: ["spaghettiFirst", "hotAddons"] },
    { id: "rose-penne", name: "Rosé Tomato Fried Chicken Penne", price: 28, img: "rose-penne.jpg",
      allergens: "dairy", desc: "Penne, rosé tomato sauce, crispy fried chicken, Grana Padano cheese.", options: ["penneFirst", "hotAddons"] },
    { id: "lemon-fish-spaghetti", name: "Lemon Garlic Crispy Fish Spaghetti", price: 28, img: "lemon-fish-spaghetti.jpg",
      allergens: "dairy", desc: "Spaghetti, dill infused lemon garlic oil, crispy fish fillet, fried capers, Grana Padano cheese.", options: ["spaghettiFirst", "hotAddons"] },
    { id: "fungi-penne", name: "Four Fungi Truffle Penne", price: 29, img: "fungi-penne.jpg",
      allergens: "dairy", desc: "Penne, creamy wild truffle sauce, shiitake mushroom, shimeiji mushroom, oyster mushroom, crispy tempura enoki mushroom, nori seaweed.", options: ["penneFirst", "hotAddons"] },
    { id: "tomyam-spaghetti", name: "Creamy Tomyam Spaghetti", price: 29, img: "tomyam-spaghetti.jpg", tags: ["Spicy"],
      allergens: "dairy, prawn", desc: "Spaghetti, creamy tomyam sauce, prawns, diced chicken, Grana Padano cheese, lime & coriander.", options: ["spaghettiFirst", "hotAddons"] },
  ]},

  { id: "burgers", name: "Brioche Burgers", note: "All burgers come with green salad & fries.", items: [
    { id: "hot-mess-burger", name: "Hot Mess Ice Cream Burger", price: 36, img: "hot-mess-burger.jpg",
      allergens: "egg, dairy", desc: "Fluffy brioche burger bun, crispy whole chicken chop, cheddar cheese, hot honey, milk ice cream, green salad, fries with choice of sriracha mayo or ranch dip.", options: ["dip", "hotAddons"] },
    { id: "fish-burger", name: "Big-O-Fish Burger", price: 32, img: "fish-burger.jpg",
      allergens: "egg, dairy", desc: "Fluffy brioche burger bun, crispy light battered perch fillet, cheddar cheese, homemade tartar sauce, green salad, fries with choice of sriracha mayo or ranch dip.", options: ["dip", "hotAddons"] },
    { id: "bbq-burger", name: "Crispy BBQ Chicken Burger", price: 32, img: "bbq-burger.jpg",
      allergens: "egg, dairy", desc: "Fluffy brioche burger bun, crispy whole chicken chop, cheddar cheese, BBQ katsu sauce, green salad, fries with choice of sriracha mayo or ranch dip.", options: ["dip", "hotAddons"] },
    { id: "nashville-burger", name: "Nashville Hot Chicken Burger", price: 33, img: "nashville-burger.jpg", tags: ["Spicy"],
      allergens: "egg, dairy", desc: "Fluffy brioche burger bun, crispy whole chicken chop, cheddar cheese, homemade Nashville hot chili oil, green salad, fries with choice of sriracha mayo or ranch dip.", options: ["dip", "hotAddons"] },
  ]},

  { id: "bites", name: "Light Bites", items: [
    { id: "fried-chicken", name: "Fried Chicken (5 pcs)", price: 22, img: "fried-chicken.jpg",
      desc: "Crispy fried chicken with sriracha mayo.",
      options: [{ name: "Flavour", type: "one", choices: [{ name: "Original", price: 0 }, { name: "Honey Butter", price: 3 }, { name: "Hot ’n’ Spicy", price: 3 }] }] },
    { id: "corn-fritters", name: "Corn Fritters (6 pcs)", price: 16, img: "corn-fritters.jpg",
      desc: "Homemade corn fritters served with Peruvian green sauce." },
    { id: "mozzarella-bites", name: "Homemade Mozzarella Bites (5 pcs)", price: 18, img: "mozzarella-bites.jpg",
      desc: "Hand-breaded fresh mozzarella fried to crispy perfection, served with Peruvian green sauce." },
    { id: "cheesy-wedges", name: "Crispy Cheesy Wedges", price: 19, img: "cheesy-wedges.jpg",
      desc: "Crispy potato wedges coated with nacho cheese sauce & mayonnaise." },
    { id: "house-fries", name: "House Fries", price: 14, img: "house-fries.jpg", desc: "Crispy fries with sriracha mayo." },
    { id: "mala-fries", name: "Mala Mala Fries", price: 15, img: "mala-fries.jpg", tags: ["Spicy"], desc: "Crispy fries seasoned with Sichuan style mala seasoning." },
    { id: "truffle-fries", name: "Truffle Fries", price: 18, img: "truffle-fries.jpg", desc: "Crispy fries seasoned with truffle oil & wild truffle paté." },
    { id: "tater-tots", name: "Tater Tots", price: 16, img: "tater-tots.jpg", desc: "Tater tots (mini hashbrowns) with homemade tartar sauce." },
  ]},

  { id: "waffles", name: "Dessert Waffles", boxFee: 2.5,
    note: "🎂 It’s your birthday? Enjoy a FREE birthday waffle with 3 scoops of ice cream (any flavour except Pistachio & Avocado).\n" +
          "• Valid 3 days: 1 day before, on, and 1 day after your birthday\n" +
          "• Min. spend RM60 (before service charge) in one receipt\n" +
          "• Dine-in only — show your IC at the counter",
    items: [
    { id: "pooh-bear", name: "Pooh Bear’s Favourite", price: 27, img: "pooh-bear.jpg", tags: ["No.1 Bestseller"],
      allergens: "egg, dairy, peanut", desc: "Hokeypokey ice cream, crushed honeycomb, peanut praline, salted caramel, basic waffle, fresh fruits.", options: ["waffleStyle", "waffleBase", "waffleAddons"] },
    { id: "pinocchio", name: "Pinocchio", price: 35, img: "pinocchio.jpg", tags: ["No.2 Bestseller"],
      allergens: "egg, dairy, almond, pistachio", desc: "Pistachio ice cream, raspberry mascarpone cream, almond crumble, basic waffle, pistachio sauce, fresh seasonal fruits.", options: ["waffleStyle", "waffleBase", "waffleAddons"] },
    { id: "tiramisu-waffle", name: "Deconstructed Tiramisu", price: 29, img: "tiramisu-waffle.jpg", tags: ["No.3 Bestseller"],
      allergens: "egg, dairy, almond", desc: "Coffee ice cream, mascarpone cream, chocolate ganache, almond crumble, basic waffle, espresso sauce.", options: ["waffleStyle", "waffleBase", "waffleAddons"] },
    { id: "prince-avocado", name: "Prince Avocado", price: 32, img: "prince-avocado.jpg", tags: ["Outlet Exclusive"], allergens: "almond, hazelnut",
      desc: "Avocado ice cream, almond crumble, feuilletine crunch, Nutella sauce, caramelised banana, chantilly cream, basic waffle.", options: ["waffleStyle", "waffleBase", "waffleAddons"] },
    { id: "fruit-paradise", name: "Fruit Paradise Waffle", price: 30, img: "fruit-paradise.jpg",
      allergens: "egg, dairy", desc: "Golden crispy waffle, 6 types of fresh fruits, honey & homemade chantilly cream.", options: ["waffleStyle", "waffleBase", "waffleAddons"] },
    { id: "mr-panda", name: "Mr. Panda", price: 28, img: "mr-panda.jpg",
      allergens: "egg, dairy, soybean, walnut", desc: "Oolong tea ice cream, Japanese kinako mochi, toasted walnut, charcoal waffle, kuromitsu (red sugar) syrup.", options: ["waffleStyle", "waffleBase", "waffleAddons"] },
    { id: "red-riding-hood", name: "Red Riding Hood", price: 32, img: "red-riding-hood.jpg",
      allergens: "egg, dairy, almond", desc: "Red strawberry ice cream, strawberry compote, vanilla custard, almond crumble, basic waffle, fresh strawberries.", options: ["waffleStyle", "waffleBase", "waffleAddons"] },
    { id: "monkey-king", name: "The Monkey King", price: 28, img: "monkey-king.jpg",
      allergens: "egg, dairy, peanut", desc: "Black chocolate ice cream, peanut praline, salted caramel, basic waffle, fresh bananas.", options: ["waffleStyle", "waffleBase", "waffleAddons"] },
    { id: "peter-pan", name: "Peter Pan", price: 27, img: "peter-pan.jpg",
      allergens: "egg, dairy, almond", desc: "Coconut ice cream, almond crumble, fresh coconut flakes, pandan kaya, pandan waffle, fresh bananas.", options: ["waffleStyle", "waffleBase", "waffleAddons"] },
    { id: "beauty-beast", name: "Beauty & The Beast", price: 30, img: "beauty-beast.jpg",
      allergens: "egg, dairy, almond", desc: "Mango ice cream, custard cream, passionfruit jelly, almond crumble, cocoa waffle, passion mango sauce, fresh mango cubes.", options: ["waffleStyle", "waffleBase", "waffleAddons"] },
    { id: "nutcracker", name: "The Nutcracker", price: 27, img: "nutcracker.jpg",
      allergens: "egg, dairy, almond, peanut", desc: "Peanut butter ice cream, almond crumble, roasted peanut, homemade peanut butter, charcoal waffle, fresh bananas.", options: ["waffleStyle", "waffleBase", "waffleAddons"] },
    { id: "alice", name: "Alice in Wonderland", price: 28, img: "alice.jpg",
      allergens: "egg, dairy, almond", desc: "Lavender blueberry ice cream, blueberry compote, almond crumble, fresh berries. For lavender lovers only!", options: ["waffleStyle", "waffleBase", "waffleAddons"] },
    { id: "chip-n-dip", name: "Chip ’n’ Dip", price: 28, img: "chip-n-dip.jpg",
      allergens: "egg, dairy, almond, hazelnut", desc: "Java chip & roasted almond ice cream, almond crumble, Nutella sauce, cocoa waffle, fresh bananas.", options: ["waffleStyle", "waffleBase", "waffleAddons"] },
    { id: "big-grey-wolf", name: "Big Grey Wolf", price: 28, img: "big-grey-wolf.jpg",
      allergens: "egg, dairy, peanut", desc: "Earl grey ice cream, peanut praline, salted caramel, charcoal waffle, fresh strawberries.", options: ["waffleStyle", "waffleBase", "waffleAddons"] },
    { id: "back-to-basic", name: "Back to Basic", price: 13, img: "back-to-basic.jpg",
      allergens: "egg, dairy", desc: "Golden crispy waffle with French butter and a choice of maple syrup or honey.",
      options: [{ name: "Syrup", type: "one", choices: [{ name: "Maple syrup", price: 0 }, { name: "Honey", price: 0 }] }, "waffleStyle", "waffleBase", "waffleAddons"] },
  ]},

  { id: "icecream", name: "Handcrafted Ice Cream", note: "Pint bundle promo: buy 2 pints 10% off, 3 pints & above 20% off — applied automatically.", items: [
    { id: "ic-avocado", name: "Avocado", price: 11, img: "ic-avocado.jpg", tags: ["Outlet Exclusive"], options: [scoop(11, 34)] },
    { id: "ic-hokeypokey", name: "Hokeypokey", price: 9, img: "ic-hokeypokey.jpg", options: [scoop(9, 29)] },
    { id: "ic-chocolate", name: "Black Chocolate", price: 9, img: "ic-chocolate.jpg", options: [scoop(9, 29)] },
    { id: "ic-vanilla", name: "Vanilla Mascarpone", price: 9, img: "ic-vanilla.jpg", options: [scoop(9, 29)] },
    { id: "ic-coffee", name: "Coffee", price: 9, img: "ic-coffee.jpg", options: [scoop(9, 29)] },
    { id: "ic-earl-grey", name: "Earl Grey", price: 10, img: "ic-earl-grey.jpg", options: [scoop(10, 32)] },
    { id: "ic-oolong", name: "Oolong Tea", price: 10, img: "ic-oolong.jpg", options: [scoop(10, 32)] },
    { id: "ic-pistachio", name: "Pistachio", price: 13, img: "ic-pistachio.jpg", options: [scoop(13, 40)] },
    { id: "ic-peanut", name: "Peanut Butter", price: 9, img: "ic-peanut.jpg", options: [scoop(9, 29)] },
    { id: "ic-java-chip", name: "Java Chip Roasted Almond", price: 10, img: "ic-java-chip.jpg", options: [scoop(10, 32)] },
    { id: "ic-peppermint", name: "Peppermint Chocolate Chip", price: 10, img: "ic-peppermint.jpg", options: [scoop(10, 32)] },
    { id: "ic-coconut", name: "Coconut", price: 9, img: "ic-coconut.jpg", options: [scoop(9, 29)] },
    { id: "ic-lavender", name: "Lavender Blueberry", price: 9, img: "ic-lavender.jpg", options: [scoop(9, 29)] },
    { id: "ic-strawberry", name: "Red Strawberry", price: 10, img: "ic-strawberry.jpg", options: [scoop(10, 32)] },
    { id: "ic-mango", name: "Mango", price: 10, img: "ic-mango.jpg", options: [scoop(10, 32)] },
    { id: "ic-yuzu", name: "Yuzu Yogurt", price: 11, img: "ic-yuzu.jpg", options: [scoop(11, 34)] },
  ]},

  { id: "cakes", name: "Cakes", note: "Cake slices are subject to today’s availability at the café.", items: [
    { id: "cake-18-layers-chocolate-cake", name: "18-Layers Chocolate Cake", price: 18, img: "cake-18-layers.jpg", allergens: "egg, dairy (no gelatin)", desc: "9 layers of moist chocolate cake and 9 layers of bittersweet chocolate ganache." },
    { id: "cake-blueberry-dream-pie", name: "Blueberry Dream Pie", price: 17, img: "cake-blueberry-pie.jpg", allergens: "egg, dairy, gelatin, almond", desc: "Almond streusel base, blueberry frangipane, lavender blueberry cheesecake and fresh blueberries." },
    { id: "cake-dubai-chocolate-cake", name: "Dubai Chocolate cake", price: 20, img: "cake-dubai.jpg", allergens: "egg, dairy, gelatin, pistachio", desc: "Chocolate cake with crispy pistachio kunafa filling, dark chocolate mousse and pistachio chocolate truffle." },
    { id: "cake-duo-chocolate-basque-cheesecake", name: "Duo Chocolate Basque Cheesecake", price: 17, img: "cake-duo-basque.jpg", allergens: "egg, dairy", desc: "Vanilla basque cheesecake with Malaysia’s single-origin creamy chocolate cremeux." },
    { id: "cake-english-lemon-gateau", name: "English Lemon Gateau", price: 17, img: "cake-lemon-gateau.jpg", allergens: "egg, dairy, gelatin", desc: "Soft chiffon cake with lemon mousse and lemon curd." },
    { id: "cake-ferrero-bar", name: "Ferrero Bar", price: 17, img: "cake-ferrero.jpg", allergens: "egg, dairy, gelatin, hazelnut", desc: "Dark chocolate brownie, feuilletine crunch, hazelnut cream cheese, hazelnut chocolate ganache." },
    { id: "cake-madagascar-vanilla-baked-cheesecake", name: "Madagascar Vanilla Baked Cheesecake", price: 20, img: "cake-cheesecake.jpg", allergens: "egg, dairy", desc: "Creamy vanilla bean baked cheesecake with graham cookie crust." },
    { id: "cake-midnight-chocolate-cheesecake", name: "Midnight Chocolate Cheesecake", price: 17, img: "cake-midnight.jpg", allergens: "dairy, gelatin", desc: "Chocolate streusel, chocolate cheesecake, chocolate cremeux." },
    { id: "cake-mochi-hojicha-sliced-cake", hidden: true, name: "Mochi Hojicha sliced cake", price: 17, img: "cake-mochi-hojicha.jpg", allergens: "egg, dairy, gelatin, walnut", desc: "Earthy and fragrant hojicha cake layered with hojicha mousse, hojicha panna cotta and topped with chewy kinako mochi cubes." },
    { id: "cake-onde-onde-cake", name: "Onde-onde Cake", price: 16, img: "cake-onde-onde.jpg", allergens: "egg, dairy (no gelatin)", desc: "Pandan cloudcake with gula melaka buttercream and fresh grated coconut flakes." },
    { id: "cake-rose-lychee-cloudcake", name: "Rose Lychee Cloudcake", price: 16, img: "cake-rose-lychee.jpg", allergens: "egg, dairy, gelatin", desc: "Soft cloudcake layered with rose infused cream, lychee and strawberries." },
    { id: "cake-tiramisu", name: "Tiramisu", price: 18, img: "cake-tiramisu.jpg", allergens: "egg, dairy, gelatin, almond", desc: "Coffee-soaked sponge cake with mascarpone cream, bittersweet chocolate and caramelized almond chunks." },
    { id: "cake-ube-cloudcake", name: "Ube Cloudcake", price: 16, img: "cake-ube.jpg", allergens: "egg, dairy, gelatin", desc: "Vanilla chiffon cake, ube (purple yam) & taro paste, mascarpone cream, fresh coconut flakes." },
    { id: "cake-yuzu-lemon-tart", name: "Yuzu Lemon Tart", price: 18, img: "cake-yuzu-tart.jpg", allergens: "egg, dairy, gelatin, almond", desc: "Almond tart shell filled with citrus frangipane, yuzu lemon curd and vanilla bean mousse." },
  ]},

  { id: "wholecakes", name: "Whole Cakes", wholeCake: true,
    // 3 photos on the "Order whole cakes" card on the café menu (item ids from this section)
    showcase: ["whole-onde-onde-cloudcake", "whole-rose-lychee-cloudcake", "whole-dubai-chocolate-cake"],
    note: "5″ serves 3–5 · 7.5″ serves 6–8 · 10″ serves 10–15.\nImages are for illustration only — cake designs may be updated from time to time. Choose self pick-up or delivery, and the date & time, for each cake when you add it. Delivery fee is charged separately (Grab / Lalamove rate).",
    viewNote: "5″ serves 3–5 · 7.5″ serves 6–8 · 10″ serves 10–15.\nWhole cakes are by pre-order — please ask our team at the counter.\nImages are for illustration only — cake designs may be updated from time to time.",
    items: [
    { id: "whole-ferrero-bar", name: "Ferrero Bar", price: 85, img: "wc-ferrero-bar.jpg", allergens: "egg, dairy, gelatin, hazelnut", desc: "Dark chocolate brownie, feuilletine crunch, hazelnut cream cheese, hazelnut chocolate ganache.", options: [whole(85, 160, 280)] },
    { id: "whole-pistachio-raspberry-bar", name: "Pistachio Raspberry Bar", price: 85, img: "wc-pistachio-raspberry-bar.jpg", allergens: "egg, dairy, gelatin, pistachio", desc: "Tart raspberry cheesecake with crunchy pistachio crust, pistachio frangipane and fresh pomegranate.", options: [whole(85, 160, 280)] },
    { id: "whole-chocolate-banana-cloudcake", name: "Chocolate Banana Cloudcake", price: 75, img: "wc-chocolate-banana-cloudcake.jpg", options: [whole(75, 140, 240)] },
    { id: "whole-rose-lychee-cloudcake", name: "Rose Lychee Cloudcake", price: 70, img: "wc-rose-lychee-cloudcake.jpg", allergens: "egg, dairy, gelatin", desc: "Soft cloudcake layered with rose infused cream, lychee and strawberries.", options: [whole(70, 130, 240)] },
    { id: "whole-ube-cloudcake", name: "Ube Cloudcake", price: 70, img: "wc-ube-cloudcake.jpg", allergens: "egg, dairy, gelatin", desc: "Vanilla chiffon cake, ube (purple yam) & taro paste, mascarpone cream, fresh coconut flakes.", options: [whole(70, 130, 240)] },
    { id: "whole-tiramisu-cake", name: "Tiramisu Cake", price: 70, img: "wc-tiramisu-cake.jpg", allergens: "egg, dairy, gelatin, almond", desc: "Coffee-soaked sponge cake with mascarpone cream, bittersweet chocolate and caramelized almond chunks.", options: [whole(70, 130, 230)] },
    { id: "whole-18-layers-chocolate-cake", name: "18 Layers Chocolate Cake", price: 70, img: "wc-18-layers-chocolate-cake.jpg", allergens: "egg, dairy (no gelatin)", desc: "9 layers of moist chocolate cake and 9 layers of bittersweet chocolate ganache.", options: [whole(70, 130, 230)] },
    { id: "whole-madagascar-vanilla-baked-cheesecake", name: "Madagascar Vanilla Baked Cheesecake", price: 75, img: "wc-madagascar-vanilla-baked-cheesecake.jpg", allergens: "egg, dairy", desc: "Creamy vanilla bean baked cheesecake with graham cookie crust.", options: [whole(75, 140, 240)] },
    { id: "whole-classic-tiramisu", name: "Classic Tiramisu", price: 75, img: "wc-classic-tiramisu.jpg", options: [whole(75, 140, 240)] },
    { id: "whole-dubai-chocolate-cake", name: "Dubai Chocolate Cake", price: 75, img: "wc-dubai-chocolate-cake.jpg", allergens: "egg, dairy, gelatin, pistachio", desc: "Chocolate cake with crispy pistachio kunafa filling, dark chocolate mousse and pistachio chocolate truffle.", options: [whole(75, 140, 240)] },
    { id: "whole-strawberry-shortcake", name: "Strawberry Shortcake", price: 65, img: "wc-strawberry-shortcake.jpg", options: [whole(65, 120, 220)] },
    { id: "whole-shine-muscat-grape-shortcake", name: "Shine Muscat Grape Shortcake", price: 65, img: "wc-shine-muscat-grape-shortcake.jpg", options: [whole(65, 120, 220)] },
    { id: "whole-onde-onde-cloudcake", name: "Onde-onde Cloudcake", price: 70, img: "wc-onde-onde-cloudcake.jpg", allergens: "egg, dairy (no gelatin)", desc: "Pandan cloudcake with gula melaka buttercream and fresh grated coconut flakes.", options: [whole(70, 130, 240)] },
    { id: "whole-english-lemon-gateau", name: "English Lemon Gateau", price: 65, img: "wc-english-lemon-gateau.jpg", allergens: "egg, dairy, gelatin", desc: "Soft chiffon cake with lemon mousse and lemon curd.", options: [whole(65, 120, 220)] },
    { id: "whole-mochi-hojicha-cake", name: "Mochi Hojicha Cake", price: 65, img: "wc-mochi-hojicha-cake.jpg", allergens: "egg, dairy, gelatin, walnut", desc: "Earthy and fragrant hojicha cake layered with hojicha mousse, hojicha panna cotta and topped with chewy kinako mochi cubes.", options: [whole(65, 120, 220)] },
    { id: "whole-black-forest", name: "Black Forest", price: 65, img: "wc-black-forest.jpg", desc: "Crispy chocolate feuilletine, chocolate chiffon cake, dark chocolate & vanilla mousse, dark cherry compote.", options: [whole(65, 120, 220)] },
    { id: "whole-sesame-matcha", name: "Sesame Matcha 2.0", price: 70, img: "wc-sesame-matcha.jpg", options: [whole(70, 130, 230)] },
    { id: "whole-blueberry-dream-pie", name: "Blueberry Dream Pie", price: 65, img: "wc-blueberry-dream-pie.jpg", allergens: "egg, dairy, gelatin, almond", desc: "Almond streusel base, blueberry frangipane, lavender blueberry cheesecake and fresh blueberries.", options: [whole(65, 120, 220)] },
    { id: "whole-vanilla-burnt-cheesecake", name: "Vanilla Burnt Cheesecake", price: 75, img: "wc-vanilla-burnt-cheesecake.jpg", options: [whole(75, 140, 240)] },
    { id: "whole-earl-grey-burnt-cheesecake", name: "Earl Grey Burnt Cheesecake", price: 75, img: "wc-earl-grey-burnt-cheesecake.jpg", options: [whole(75, 140, 240)] },
    { id: "whole-yuzu-lemon-tart", name: "Yuzu Lemon Tart", price: 70, img: "wc-yuzu-lemon-tart.jpg", allergens: "egg, dairy, gelatin, almond", desc: "Almond tart shell filled with citrus frangipane, yuzu lemon curd and vanilla bean mousse.", options: [whole(70, 130, 230)] },
    { id: "whole-uji-matcha-basque-cheesecake", name: "Uji Matcha Basque Cheesecake", price: 110, img: "wc-uji-matcha-basque-cheesecake.jpg", tags: ["Loaf 7.5″ × 3.5″"], desc: "Vanilla basque cheesecake with creamy uji matcha ganache." },
    { id: "whole-duo-chocolate-basque-cheesecake", name: "Duo Chocolate Basque Cheesecake", price: 110, img: "wc-duo-chocolate-basque-cheesecake.jpg", tags: ["Loaf 7.5″ × 3.5″"], allergens: "egg, dairy", desc: "Vanilla basque cheesecake with Malaysia’s single-origin creamy chocolate cremeux." },
    { id: "whole-midnight-chocolate-cheesecake", name: "Midnight Chocolate Cheesecake", price: 110, img: "wc-midnight-chocolate-cheesecake.jpg", tags: ["Loaf 7.5″ × 3.5″"], allergens: "dairy, gelatin", desc: "Chocolate streusel, chocolate cheesecake, chocolate cremeux." },
  ]},

  { id: "cookies", name: "Cookies", items: [
    { id: "cookie-chocolate-pecan", name: "Chocolate Pecan Cookies", price: 28, img: "cookie-chocolate-pecan.jpg" },
    { id: "cookie-espresso-crunch", name: "Espresso Crunch Cookies", price: 28, img: "cookie-espresso-crunch.jpg" },
    { id: "cookie-parmesan-floss", name: "Parmesan and Chicken Floss Sablé", price: 25, img: "cookie-parmesan-floss.jpg" },
  ]},

  { id: "coffee", name: "Coffee", items: [
    { id: "espresso", name: "Espresso", price: 8, img: "espresso.jpg", desc: "Pure espresso.", options: ["shot"] },
    { id: "long-black", name: "Long Black", price: 10, img: "long-black.jpg", imgIced: "long-black-iced.jpg", desc: "Espresso with water.", options: ["temp", "iceIfIced", "shot"] },
    { id: "latte", name: "Latte", price: 13, img: "latte.jpg", allergens: "dairy", desc: "Espresso with barista milk.", options: ["temp", "iceIfIced", "coffeeExtras"] },
    { id: "cappuccino", name: "Cappuccino", price: 12, img: "cappuccino.jpg", allergens: "dairy", desc: "Espresso with barista milk, frothed to foamy.", options: ["coffeeExtras"] },
    { id: "piccolo", name: "Piccolo Latte", price: 11, img: "piccolo.jpg", allergens: "dairy", desc: "Espresso with barista milk: less milk, so the espresso tastes stronger.", options: ["coffeeExtras"] },
    { id: "flirty", name: "F’lirty", price: 15, img: "flirty.jpg", allergens: "dairy", desc: "Fluffed’s version of Dirty, made with our house recipe secret cold milk.", options: ["lessSweet", "coffeeExtras"] },
    { id: "tiramisu-latte", name: "Tiramisu Latte", price: 17, img: "tiramisu-latte.jpg", allergens: "dairy", desc: "Iced latte topped with tiramisu mascarpone cream & cocoa powder.", options: ["lessSweet", "ice", "coffeeExtras"] },
    { id: "einspanner-latte", name: "Einspanner Latte", price: 17, img: "einspanner-latte.jpg", allergens: "dairy", desc: "Espresso with secret cold milk & velvet cream.", options: ["lessSweet", "ice", "coffeeExtras"] },
    { id: "miso-caramel-latte", name: "Miso Caramel Latte", price: 17, img: "miso-caramel-latte.jpg", allergens: "dairy, soybean", desc: "Salted caramel latte topped with umami miso foam & roasted soy bean powder.", options: ["lessSweet", "ice", "coffeeExtras"] },
    { id: "midnight-mocha", name: "Midnight Mocha", price: 16, img: "midnight-mocha.jpg", imgIced: "midnight-mocha-iced.jpg", allergens: "dairy", desc: "Extra dark chocolate & espresso with velvet cream.", options: ["temp", "lessSweet", "iceIfIced", "coffeeExtras"] },
    { id: "mont-blanc", name: "Mont Blanc", price: 16, img: "mont-blanc.jpg", allergens: "dairy", desc: "Iced black topped with creamy foam with a hint of citrus & camelia.", options: ["lessSweet", "ice", "shot"] },
    { id: "yuzu-sunrise", name: "Yuzu Sunrise", price: 16, img: "yuzu-sunrise.jpg", desc: "When fresh yuzu orange juice meets bold espresso.", options: ["lessSweet", "ice", "shot"] },
    { id: "autumn", name: "Autumn", price: 16, img: "autumn.jpg", desc: "Light crisp apple juice with iced shaken maple espresso.", options: ["lessSweet", "ice", "shot"] },
    { id: "duo-float", name: "Duo Coffee Float", price: 19, img: "duo-float.jpg", desc: "For the sleepyheads! Iced latte with coffee ice cream & velvet cream.", options: ["coffeeExtras"] },
    { id: "affogato", name: "Fluffed’s Affogato", price: 17, img: "affogato.jpg", allergens: "dairy", desc: "Espresso, hokeypokey ice cream, honeycomb bits.", options: ["shot"] },
  ]},

  { id: "matcha", name: "Matcha & Hojicha", items: [
    { id: "matcha-latte", name: "Matcha Latte", price: 15, img: "matcha-latte.jpg", allergens: "dairy", desc: "Matcha with barista milk.", options: ["temp", "sweet", "iceIfIced", "teaLatteExtras"] },
    { id: "hojicha-latte", name: "Hojicha Latte", price: 15, img: "hojicha-latte.jpg", allergens: "dairy", desc: "Hojicha with barista milk.", options: ["temp", "sweet", "iceIfIced", "teaLatteExtras"] },
    { id: "miso-hojicha", name: "Miso Hojicha Latte", price: 17, img: "miso-hojicha.jpg", allergens: "dairy, soybean", desc: "Earthy hojicha latte topped with miso caramel foam & roasted soybean powder.", options: ["lessSweet", "oatMilk"] },
    { id: "coconut-matcha", name: "Coconut Matcha Cloud", price: 16, img: "coconut-matcha.jpg", allergens: "dairy", desc: "Smooth matcha cloud foam with refreshing coconut water.", options: ["lessSweet", "ice"] },
    { id: "strawberry-oat-matcha", name: "Strawberry Oat Matcha", price: 17, img: "strawberry-oat-matcha.jpg", allergens: "oat", desc: "Matcha with oat milk & homemade strawberry compote.", options: ["lessSweet", "ice"] },
    { id: "uji-float", name: "Uji Matcha Float", price: 19, img: "uji-matcha-float.jpg", desc: "Iced matcha latte & uji matcha ice cream." },
  ]},

  { id: "tea", name: "Tea", items: [
    // no photo: the menu card shows no picture, the shuffle shows the flavour name
    { id: "teabag", shuffleBy: "Flavour", name: "Teabag Tea", price: 10, desc: "Flowery Rose Tea, Earl Grey Blue Flower, Chamomile Serenity, Sencha Shokai, Moroccan Mint, Mango Lichee.", options: ["temp", { name: "Flavour", type: "one", choices: [
      { name: "Flowery rose tea", price: 0, desc: "Black tea, rose petals." },
      { name: "Earl grey blue flower", price: 0, desc: "Black tea, cornflower petals, blue mallow blossoms, aroma." },
      { name: "Chamomile serenity", price: 0, desc: "Caffeine-free: rooibos, chamomile, honeybush, lemon balm, fennel seed, lemongrass, ginseng root." },
      { name: "Sencha shokai", price: 0, desc: "100% green tea." },
      { name: "Moroccan mint", price: 0, desc: "Green tea, peppermint leaves, aroma." },
      { name: "Mango lichee", price: 0, desc: "Green tea, mango flakes, wolfberries, safflowers, rose petals, aroma." } ] }, "sweet", "iceIfIced"] },
    { id: "london-fog", name: "London Fog", price: 15, img: "london-fog.jpg", allergens: "dairy", desc: "Earl grey oat milk tea with earl grey foam.", options: ["temp", "sweet", "iceIfIced"] },
    { id: "hello-summer", name: "Hello Summer", price: 16, img: "hello-summer.jpg", desc: "Best thirst quencher! Iced earl grey tea with fresh mango purée & passionfruit pulp.", options: ["lessSweet", "ice"] },
  ]},

  { id: "noncoffee", name: "Non-Coffee", items: [
    { id: "hot-chocolate", name: "Chocolate", price: 15, img: "hot-chocolate.jpg", allergens: "dairy", desc: "Premium in-house blend dark chocolate.", options: ["temp", "lessSweet", "iceIfIced", "oatMilk"] },
    { id: "einspanner-chocolate", name: "Einspanner Thiccc Chocolate", price: 17, img: "einspanner-chocolate.jpg", allergens: "dairy", desc: "Thiccc with the 3c’s iced chocolate with velvety whipped cream.", options: ["lessSweet", "ice", "oatMilk"] },
    { id: "blueberry-chocolate", name: "Blueberry Chocolate", price: 16, img: "blueberry-chocolate.jpg", allergens: "dairy", desc: "Luscious iced chocolate with bright & tangy blueberry compote.", options: ["lessSweet", "ice", "oatMilk"] },
    { id: "honey-lemon", name: "Honey Lemon", price: 11, img: "honey-lemon.jpg", desc: "Honey and refreshing lemon.", options: ["temp", "lessSweet", "iceIfIced"] },
    { id: "orange-juice", name: "Cold-Pressed Orange Juice", price: 15, img: "orange-juice.jpg", desc: "100% orange juice." },
  ]},

  { id: "soda", name: "Refreshing Soda", items: [
    { id: "soda-peach", name: "White Peach Strawberry Soda", price: 15, img: "soda-peach.jpg", desc: "White peach purée, fresh strawberries, soda.", options: ["lessSweet", "ice"] },
    { id: "soda-passionfruit", name: "Passionfruit Lemon Soda", price: 15, img: "soda-passionfruit.jpg", desc: "Passionfruit purée, fresh lemon slices, soda.", options: ["lessSweet", "ice"] },
    { id: "apple-soda", name: "Apple Lime Sour Plum Soda", price: 15, img: "apple-soda.jpg", desc: "Fresh apple slices, lime, sour plum, soda.", options: ["lessSweet", "ice"] },
  ]},

  { id: "frappe", name: "Frappe", note: "Made with Fluffed’s own ice creams!", items: [
    { id: "frappe-strawberry", name: "Strawberry & Cream", price: 19, img: "frappe-strawberry.jpg", allergens: "dairy", desc: "Strawberry ice cream, strawberry compote, fresh strawberries, milk, ice.", options: ["lessSweet"] },
    { id: "frappe-brownie", name: "Chocolate Brownie", price: 20, img: "frappe-brownie.jpg", allergens: "dairy", desc: "Chocolate ice cream, in-house dark chocolate mix & brownie cubes, chocolate shavings, milk, ice.", options: ["lessSweet"] },
    { id: "frappe-peppermint", name: "Peppermint Mocha", price: 19, img: "frappe-peppermint.jpg", allergens: "dairy", desc: "Peppermint ice cream, in-house dark chocolate mix, coffee powder, chocolate shavings, milk, ice.", options: ["lessSweet"] },
  ]},

  { id: "smoothie", name: "Real Fruit Smoothies", items: [
    { id: "green-goddess", name: "Green Goddess", price: 22, img: "green-goddess.jpg", allergens: "dairy", desc: "Kale, mango, banana, yogurt, coconut water, honey." },
    { id: "berry-boost", name: "Berry Boost", price: 23, img: "berry-boost.jpg", allergens: "dairy", desc: "Strawberry, raspberry, blueberry, yogurt, mango, banana, coconut water, honey." },
    { id: "mango-tango", name: "Mango Tango", price: 22, img: "mango-tango.jpg", allergens: "dairy", desc: "Mango, banana, passionfruit, yogurt, coconut water, honey." },
  ]},

  /* Merchandise: not in BLIND_BOX, so the top "Let Fluffed pick" never picks it.
     It still gets its own 🎲 Shuffle button on the section. */
  { id: "merch", name: "Merchandise & Gift", items: [
    { id: "pin-logo", name: "Fluffed Enamel Pin – Logo", price: 15, img: "pin-logo.jpg", desc: "Enamel pin in Fluffed logo." },
    { id: "pin-cake", name: "Fluffed Enamel Pin – Cake", price: 15, img: "pin-cake.jpg", desc: "Enamel pin in Fluffed signature cake – Rose Lychee Cloudcake." },
    { id: "pin-waffle", name: "Fluffed Enamel Pin – Waffle", price: 15, img: "pin-waffle.jpg", desc: "Enamel pin in Fluffed signature waffle – Pooh Bear’s Favourite." },
    { id: "tumbler", name: "Fluffed Cloud Travel Cup Set", price: 55, img: "tumbler.jpg", desc: "Fluffed Cloud tumbler with carry strap, in a Fluffed gift box." },
  ]},
];
