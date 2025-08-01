# Yi Link Grabber - User Documentation

Welcome to Yi Link Grabber! This document will guide you through using the extension to its full potential.

### 1. What is Yi Link Grabber?

Yi Link Grabber is a powerful browser extension designed to instantly extract all the hyperlinks from your current webpage. With a single click, it scans the page, gathers every link, and presents them in a new, organized tab. From there, you can easily filter, search, copy, or download the links for your own use. It's the perfect tool for developers, researchers, and anyone who needs to quickly collect web resources.

![Yi Link Grabber Icon](https://i.imgur.com/O4sT2yS.png)

---

### 2. How to Use

Getting started is incredibly simple.

1.  **Navigate to a Webpage:** Go to any webpage from which you want to grab links.
2.  **Click the Extension Icon:** Click the "Yi Link Grabber" icon in your browser's toolbar.
3.  **View Your Links:** A new browser tab will automatically open, displaying all the links found on that page. It's that easy!

---

### 3. Understanding the Results Page

The results page is where all the magic happens. It's designed to give you full control over the extracted links.

![Yi Link Grabber Results Page](https://i.imgur.com/tH4C0fB.png)

#### **The Header**

* **Source:** At the top right, you'll see the title of the webpage you just scraped. This is a clickable link that will take you back to the original source page.

#### **The Controls Bar**

This bar contains powerful tools to refine your link list.

* **Filter links by keyword...**: This search bar allows you to instantly filter the list to show only links containing the specific text you type.
* **Unique**: Check this box to hide all duplicate links, showing you a clean list where each URL appears only once.
* **External**: Check this box to show only links that lead to a different website than the one you scraped. This is perfect for seeing where a page is pointing to externally.
* **Group**: This checkbox is present in the UI but currently has no associated function.

#### **The Link Table**

This is the main area where your links are displayed.

* **#**: A simple counter for the number of links.
* **Link URL**: The full URL of the extracted link. You can click on any link here to open it in a new tab.
* **Copy Icon**: On the far right of each row, a copy icon will appear when you hover over it. Click this to copy just that single link to your clipboard.

#### **The Footer**

At the bottom of the page, you'll find the main action buttons.

* **Link Count**: Shows a live count of how many links are currently visible after your filters have been applied.
* **Download Button**:
    * **What it does:** Instantly saves all *currently visible* links to a plain text file named `links.txt` on your computer.
    * **How to use:** After filtering your links, click this button to trigger a browser download. Each link will be on a new line in the file.
* **Copy All Button**:
    * **What it does:** Copies all *currently visible* links to your clipboard, with each link separated by a new line.
    * **How to use:** Filter your list to get the exact links you need, then click this button to copy them all at once. The button text will change to "Copied!" for a moment to confirm the action.

---

### 4. Permissions Explained

Yi Link Grabber requires a few permissions to work its magic, and we believe in being transparent about why they are needed.

* `activeTab`: This allows the extension to access the content of the webpage you are currently viewing *only when you click the icon*. It cannot see or access any other tabs.
* `scripting`: This permission is required to run the script that finds and extracts the links from the webpage.
* `storage`: This is used to pass the list of links from the background to the results page and to save your filter settings (like whether "Unique" was checked) for your next session.