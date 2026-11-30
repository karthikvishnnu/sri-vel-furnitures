# Sri Vel Furnitures

A responsive furniture showcase built with HTML, CSS and vanilla JavaScript.

Website: https://karthikvishnnu.github.io/sri-vel-furnitures/

## Features

- Furniture collections, category filters, search, and product details
- Saved favourites stored in the visitor's browser
- Product enquiries prepared for WhatsApp
- Click-to-call and directions to the Tirupur showroom
- Responsive layouts and keyboard-accessible dialogs

## Run locally

Open `index.html`, or run `python -m http.server 8080` in this directory and visit `http://localhost:8080`.

## Update the website

Edit `index.html`, `styles.css`, and `app.js`. Catalogue entries are in the `PRODUCTS` array in `app.js`; images are in `assets/`. GitHub Pages publishes the `main` branch's root directory.

The catalogue contains illustrative sample products and AI-generated imagery. Replace these with verified showroom inventory and actual product photos. Prices, stock, sizes and finishes must be confirmed with the showroom.

## Contact

## Staff invoices

The `invoice.html` page provides a basic password gate, an invoice form, an A4 PDF download, printing, native PDF sharing, and itemised WhatsApp messages. Customer details are not persisted by the page. Change `DEFAULT_PASSWORD` in `invoice.js` and republish to change the gate password.

The gate runs entirely in public browser code and is not secure authentication. Invoice numbers are allocated only on the current browser; check uniqueness across devices. This is a general invoice template, not a configured GST tax invoice. Native PDF sharing depends on device support; otherwise download the PDF and attach it in WhatsApp. The site does not automatically send messages.

Sri Vel Furnitures, opposite Dmart, Thirumuruganpoondi, Tirupur, Tamil Nadu. Phone / WhatsApp: +91 96556 79261.

The enquiry form opens WhatsApp so the visitor can review and send the message. This static website does not store or automatically send enquiries.
