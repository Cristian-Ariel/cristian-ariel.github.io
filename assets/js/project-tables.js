
/* ----------------------------------------------------------------------
   Expandable Project Tables

   Preserve native Markdown tables, with horizontal and vertical scrolling,
   sticky headers, optional expansion controls and numbered captions.
   ---------------------------------------------------------------------- */

(() => {
  const tables = document.querySelectorAll(".project-body table");

  tables.forEach((table, index) => {
    if (table.closest(".project-table-scroll")) {
      return;
    }

    const wrapper = document.createElement("div");
    wrapper.className = "project-table";

    const scrollContainer = document.createElement("div");
    scrollContainer.className = "project-table-scroll";
    scrollContainer.id = `project-table-scroll-${index + 1}`;

    const footer = document.createElement("div");
    footer.className = "project-table__footer";

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "button button--accent project-table__toggle";
    toggle.textContent = "Expand";
    toggle.setAttribute("aria-label", `Expand table ${index + 1}`);
    toggle.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", scrollContainer.id);


    /* ----- Optional Markdown Caption ---------------------------------- */

    // Capture the caption before moving the table into its new wrapper.

    const nextElement = table.nextElementSibling;
    const firstNode = nextElement?.firstChild;

    const hasCaption =
      !table.caption &&
      nextElement?.tagName === "P" &&
      firstNode?.nodeType === Node.TEXT_NODE &&
      /^Table:\s*/.test(firstNode.textContent) &&
      nextElement.textContent.replace(/^Table:\s*/, "").trim() !== "";

    const caption = hasCaption ? nextElement : null;

    table.before(wrapper);
    wrapper.append(scrollContainer, footer);
    scrollContainer.append(table);

    if (caption) {
      // Replace the marker while preserving inline Markdown formatting.

      firstNode.textContent = firstNode.textContent.replace(
        /^Table:\s*/,
        `Table ${index + 1}. `
      );

      caption.classList.add("project-table__caption");
      caption.id = `project-table-caption-${index + 1}`;

      // Keep the caption outside the scrollable area, beside the button.

      footer.append(caption);
      table.setAttribute("aria-labelledby", caption.id);
    }

    footer.append(toggle);


    /* ----- Content-based Cell Sizing ---------------------------------- */

    // Limit long descriptions without forcing narrow cells to grow.
    // Move existing nodes to preserve links and inline Markdown formatting.

    for (const row of table.rows) {
      for (const cell of row.cells) {
        const content = document.createElement("div");
        content.className = "project-table__cell-content";

        while (cell.firstChild) {
          content.append(cell.firstChild);
        }

        cell.append(content);
      }
    }


    /* ----- Expand / Collapse State ------------------------------------ */

    function setExpanded(expanded) {
      wrapper.classList.toggle("project-table--expanded", expanded);

      toggle.setAttribute("aria-expanded", String(expanded));

      toggle.textContent = expanded ? "Collapse" : "Expand";

      toggle.setAttribute(
        "aria-label",
        `${expanded ? "Collapse" : "Expand"} table ${index + 1}`
      );
    }


    /* ----- Table Overflow Detection ---------------------------------- */

    function updateTable() {
      const expanded = wrapper.classList.contains(
        "project-table--expanded"
      );

      const previewHeight = parseFloat(
        getComputedStyle(wrapper).getPropertyValue(
          "--project-table-preview-height"
        )
      );

      const scrollbarHeight =
        scrollContainer.offsetHeight -
        scrollContainer.clientHeight;

      // Measure the full table, even when its viewport is height-limited.

      const needsExpansion = expanded
        ? table.getBoundingClientRect().height +
          scrollbarHeight > previewHeight + 1
        : scrollContainer.scrollHeight >
          scrollContainer.clientHeight + 1;

      toggle.hidden = !needsExpansion;
      footer.hidden = !caption && !needsExpansion;

      if (!needsExpansion && expanded) {
        setExpanded(false);
      }


      /* ----- Keyboard Accessibility ---------------------------------- */

      const hasOverflow =
        scrollContainer.scrollWidth >
          scrollContainer.clientWidth + 1 ||
        scrollContainer.scrollHeight >
          scrollContainer.clientHeight + 1;

      if (hasOverflow) {
        scrollContainer.tabIndex = 0;

        scrollContainer.setAttribute("role", "region");

        scrollContainer.setAttribute(
          "aria-label",
          caption?.textContent.trim() ||
          table.caption?.textContent.trim() ||
          `Scrollable table ${index + 1}`
        );
      } else {
        scrollContainer.removeAttribute("tabindex");
        scrollContainer.removeAttribute("role");
        scrollContainer.removeAttribute("aria-label");
      }
    }


    /* ----- Expand / Collapse Button ---------------------------------- */

    toggle.addEventListener("click", () => {
      const expanded = wrapper.classList.contains(
        "project-table--expanded"
      );

      setExpanded(!expanded);

      // Return to the first row after collapsing.

      if (expanded) {
        scrollContainer.scrollTop = 0;
      }

      updateTable();

      // Keep the button visible after collapsing.

      if (expanded && !toggle.hidden) {
        toggle.scrollIntoView({ block: "nearest" });
      }
    });


    /* ----- Initialization and Resize Detection ----------------------- */

    updateTable();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(updateTable);

      observer.observe(scrollContainer);
      observer.observe(table);
    } else {
      window.addEventListener("resize", updateTable);
    }
  });
})();
