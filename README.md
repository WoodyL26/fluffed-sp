# Fluffed Sri Petaling — Menu & WhatsApp Order

Customers open the link, pick items, and tap **Send order via WhatsApp**.
WhatsApp opens with the order typed in, addressed to the cashier (016-236 1668).
There is no payment and no server, only these files.

There are three links:

| Link | For |
|---|---|
| https://woodyl26.github.io/fluffed-sp/ | Café menu (dine-in / takeaway orders, opening hours only) |
| https://woodyl26.github.io/fluffed-sp/cakes.html | Whole cake pre-orders for self pick-up or delivery (can be sent any time) |
| https://woodyl26.github.io/fluffed-sp/menu.html | **Look only**, for the QR in the café. Customers browse, then order at the counter. No order, no WhatsApp |

Each link has its own order, so a cake order never mixes with a café order.

## Files

| File | What it is |
|---|---|
| `menu.js` | **The menu.** Prices, items, add-ons, shop info, opening hours. This is the only file staff need to edit. |
| `images/` | Product photos (`.jpg`) and the logo. |
| `index.html`, `cakes.html`, `menu.html`, `style.css`, `app.js` | The website itself (café menu page, cake page and look-only menu). No need to touch these. |

## Put it online with GitHub Pages (one time, about 10 minutes)

1. Create a free account at https://github.com (or sign in).
2. Click **+** (top right), then **New repository**.
   - Repository name: `fluffed-menu`
   - Choose **Public**. GitHub Pages is free only for public repositories.
   - Click **Create repository**.
3. On the new page, click **uploading an existing file**.
4. Drag **everything inside** the `fluffed-menu` folder into the box: `index.html`, `style.css`, `app.js`, `menu.js`, `README.md` and the `images` folder.
   Do not drag the folder itself. The files must be at the top level.
5. Click **Commit changes**.
6. Go to **Settings**, then **Pages** (left menu).
   - Source: **Deploy from a branch**
   - Branch: **main**, folder **/ (root)**, then click **Save**.
7. Wait 1–2 minutes and refresh. GitHub shows your link:
   `https://YOUR-USERNAME.github.io/fluffed-menu/`

Send that link to customers on WhatsApp, Instagram and other channels.

## Change the menu later

1. Open the repository on github.com, then click `menu.js`.
2. Click the **pencil icon** (Edit).
3. Make the change. For example:
   - Change a price: `price: 22,` → `price: 24,`
   - Sold out today: add `soldOut: true,` to the item, e.g.
     `{ id: "carbonara", name: "Duck Duck Carbonara", price: 32, soldOut: true, ...`
     To sell it again, remove `soldOut: true,`.
     For your own wording, use text instead of `true`, e.g. `soldOut: "Temporarily unavailable",`
   - Not on sale yet (e.g. new menu not launched): add `hidden: true,` to the item.
     It disappears from the menu, the shuffle and the tabs (a section with every item hidden disappears too).
     To launch it, remove `hidden: true,`. Search menu.js for `hidden: true` to find them all.
     (Yuzu Lemon Tart slice uses this now).
   - Hide an item completely: add `hidden: true,`
4. Click **Commit changes**. The website updates in about 1 minute.

Keep the commas, quotes and brackets as they are. If the page goes blank after an edit,
a comma or quote is usually missing. Open the file's **History** on GitHub to see the last good version.

## New items, seasonal items and news

- **New badge:** add `tags: ["New"],` to an item. It gets a green "New" badge and also
  appears in the row at the top of the menu.
- **Seasonal badge:** add `tags: ["Seasonal"],` instead. It gets a pink "Seasonal" badge, and
  seasonal items show first in the top row. The row is titled "What's New",
  "Seasonal Specials" or "New & Seasonal", depending on which badges are in use.
- **Start and end dates:** add `from: "2026-12-20",` and/or `until: "2027-01-05",` to an item.
  It only shows on the menu between those dates (Malaysia time, both days included).
  After `until`, the item disappears by itself.
- **Remove a badge:** delete the `tags: ["New"],` part. The item stays on the menu.
- **News banner:** edit `NEWS` near the top of `menu.js`:

  ```js
  const NEWS = [
    { text: "🎄 Christmas specials are here!", until: "2026-12-31" },
    { text: "Closed on 1 Jan for New Year", from: "2026-12-28", until: "2027-01-01" },
  ];
  ```

  Each line is one message, and `from` and `until` are optional. A news line shows on the café
  menu only. Add `page: "cakes"` to show it on the cake page instead, or `page: "both"`.
  To remove the banner completely, leave it empty: `const NEWS = [];`
- **Top row of photo cards:** currently switched off (`const SHOW_HIGHLIGHT_ROW = false;`),
  because the Christmas section is already first on the menu. Set it to `true` to show a
  swipeable row of every item tagged `"Christmas"`, `"Seasonal"` or `"New"`.
  `HIGHLIGHT_TITLE` sets the row's title.
- **Banner link:** add `link: "christmas"` (a section id) to a news line. Tapping the banner
  then jumps to that section.
- **Christmas 2026:** the "Christmas Specials" section is at the top of the menu. Every item in
  it has `until: "2026-12-31"`, so the section, the row and the banner all disappear by
  themselves on 1 Jan.

## Look-only menu (`menu.html`)

- It uses the same `menu.js`, so a price, photo or sold-out change shows on every page. There is nothing extra to update.
- It has no order button, no cart, no WhatsApp and no news banner.
- Sections listed in `VIEW_HIDE` in `menu.js` don't show there (now `["christmas", "wholecakes"]`). To show everything, use `const VIEW_HIDE = [];`
- Tapping an item shows its photo, description, sizes and add-on prices to read. "Let Fluffed pick" and Shuffle still work, as ideas only.
- `VIEW_NOTE` in `menu.js` is the 10% dine-in service charge note under the logo and on every item. Use `""` to remove it.
- A section can have its own `viewNote: "..."`, used there instead of `note` (Whole Cakes has one).
- **Do not rename `menu.html`.** The printed QR codes open that exact address.

## Blind box ("Can't decide? Let Fluffed pick!")

- The button sits at the top of the café menu. Customers choose a mood (Something sweet,
  Something savory, A drink, or Surprise me = 1 food + 1 drink). The photos then shuffle, and
  it reveals a pick with "Add to order", "Options ›", "Shuffle again" and "Change mood".
- A pick that has a "Pick 1" or "Pick N" choice (hot/iced, flavour, base…) shows
  "Choose options ›". It can't be added until the customer chooses its options; "Add" then shows
  a reminder. "Use these options" takes them back to the box with the choice and note shown.
  Picks with only optional add-ons can be added straight away ("Options ›" is optional).
  Sweetness and ice level don't count: they start on Normal.
- In Surprise me, each of the 2 picks has a "🔀 Change" button: it shuffles only that one and
  keeps the other. "Shuffle both" shuffles both again.
- Every menu section with 2 or more pickable items also has a "🎲 Shuffle" button beside its
  title. It picks only from that section (for example only ice cream).
- `BLIND_BOX` in `menu.js` lists which menu sections each mood picks from.
  Merchandise & Gift (`merch`) is in none of them on purpose: only its own section Shuffle picks merchandise.
  `food` is the food half of Surprise me (now without ice cream and cookies).
  Set `const BLIND_BOX = null;` to hide the button and the section Shuffle buttons.
- It never picks Christmas or Seasonal items, whole cakes, dine-in only, sold-out items, or
  items without a photo.
- `shuffleBy: "Flavour"` on an item (used on Teabag Tea) makes each flavour its own pick, for
  example "Teabag Tea · Mango lichee", with that flavour already chosen. Such an item is picked
  even without a photo (its name shows instead).
- An item with no `img` shows no picture on the menu card (only the + button) and no photo in
  the item screen. In the shuffle its card shows the name instead, e.g. "Teabag Tea" above
  "Mango lichee". Teabag Tea works this way.

## Dine-in only items, whole cakes, pick-2 options

- `dineIn: true`: the item shows on the menu with its photo and description, but it can't be
  added to an order. A "Dine-in only" note is shown instead. The price is optional.
- `wholeCake: true`: set on the Whole Cakes section and on Velvet Cherry. These cakes are
  ordered on the cake page (`cakes.html`) only:
  - On the café menu, the Whole Cakes section shows one "Order whole cakes" card that opens the
    cake page. A whole cake in another section (Velvet Cherry) opens straight to that cake.
    The 3 photos on that card are set by `showcase: [...]` on the Whole Cakes section in
    `menu.js` (cake ids, in order).
  - When a customer adds a cake, it asks for a postcard message, number of candles, plastic
    knife yes/no, birthday tag yes/no, **Self pick-up or Delivery**, and **its own date and
    time**. Two cakes can have different times, and one can be picked up while the other is
    delivered.
  - Delivery asks for the delivery address (the phone remembers the last address typed).
    The page, the order total and the WhatsApp message all say the delivery fee is not
    included and is charged separately at the Grab / Lalamove rate.
  - Time slots are every 30 minutes from 12:30pm to 10pm. For today, only slots at least
    1 hour from now are offered.
  - The WhatsApp message repeats the full cake order form for each cake (cake, size, name,
    contact, message, candles, knife, tag, then either SELF PICK UP: date, time, venue, or
    DELIVERY: date, time, address, delivery fee charged separately).
- `preorderDays: 2`: the earliest collection date is 2 days from today. The latest date is the
  cake's `until` date, if it has one.
- Hot food add-ons are in 4 groups in `OPTIONS` in `menu.js`: `hotProteins`, `hotSides`,
  `hotDips` and `hotIceCream`. Each has `fold: "Add-ons"`, so they sit together behind one
  "＋ Add-ons" button that customers tap to open. To change an add-on price, edit it in its
  group. Dishes get all 4 groups with `options: ["hotAddons"]`.
- Dessert waffle toppings work the same way: `topFruits`, `topSpreads`, `topSauces`, `topBits`
  behind one "＋ Toppings" button. Waffles get all 4 with `options: ["waffleAddons"]`.
- Drink preferences in `OPTIONS`: `sweet` (Normal / Less sweet / No sugar), `lessSweet`
  (Normal / Less sweet), `ice` (Normal ice / Less ice) and `iceIfIced` (the same, shown only after
  the customer picks Iced). They are `quiet: true`: they start on the first choice, and that choice
  is not written in the cart or the WhatsApp order, so the cashier only sees "Less sweet", "Less ice"
  and so on. `oatMilk` adds Oat milk +RM1 (Miso Hojicha Latte and the chocolate drinks). `teaLatteExtras` adds an Espresso shot
  +RM3 (coffee) and Oat milk +RM1 (Matcha Latte, Hojicha Latte).
- `pick: 2` on a `"many"` option group: the customer must tick exactly 2 (used for the cookie
  gift box flavours).

## Add or change a photo

1. Make the photo small first: about 640 px wide, under 200 KB.
2. In the repository, open the `images` folder, click **Add file**, then **Upload files**.
3. In `menu.js`, set the item's `img: "your-photo-name.jpg",`

## Opening hours

Ordering is turned on only between `open` and `lastOrder` (Malaysia time), set in `menu.js`:

```js
hours: { open: "12:30", lastOrder: "22:15", close: "22:30" },
```

Outside these hours, customers can still browse the menu, but the Send button is turned off.

## Good to know

- Customers can edit the WhatsApp text before sending, so the cashier should check the total.
- Website orders have no service charge or SST. The total shown is the final price.
- Each waffle (savory and dessert) adds a RM2.50 takeaway box fee automatically. Change it with `boxFee:` in `menu.js`.
- The pint bundle promo (2 pints 10% off, 3+ pints 20% off) is calculated automatically.
- The repository is public, so anyone can see these files. Never put passwords or private information in it.
