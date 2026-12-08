---
title: "Events"
section: "Admin Controls"
source: https://staging.llumen.io/help/platform-settings/events
description: "Events are named, recurring date ranges, such as Christmas, Ramadan or the fourth Thursday of November. Seasonal filters offer them to viewers so people pick \"Eid al-Fitr\" instead of typing dates. This page is for system administrators and data administrators who keep the event list. Anyone who is signed in can see the events through filters, but only those two roles can change the list."
---

# Events

Events are named, recurring date ranges, such as Christmas, Ramadan or the fourth Thursday of November. Seasonal [filters](/platform-settings/filters) offer them to viewers so people pick "Eid al-Fitr" instead of typing dates. This page is for system administrators and data administrators who keep the event list. Anyone who is signed in can see the events through filters, but only those two roles can change the list.

Open **Platform Settings**, then **Events**. The list shows each event's **Name** with its rule underneath (for example "December 25"), its **Type** (Gregorian, Hijri or Relative) and whether it is **Active**. You can search by name, narrow the list with the **Type** menu and change the order with the sort menu (**Default**). A new database already contains common events such as New Year's Day, Christmas, Eid al-Fitr, Ramadan and US Thanksgiving.

## Create an event

1.  Click **\+ Create event**. The **Create Event** dialog opens.
2.  Under **Details**, enter the **Name (English)**. The **Name (Arabic)**, **Description** and **Timezone** (default `UTC`) are optional. **Active** is ticked by default; an inactive event is hidden from filters.
3.  Under **Recurrence**, choose how the event repeats: **Gregorian**, **Hijri**, **Relative** or **Custom**.
4.  For **Gregorian**, choose the **Month**, then the **Day** and the **Duration (days)**.
5.  Check the **Preview**. It lists the **Computed ranges** for the next few years, for example "2026-03-14 to 2026-03-15", so you can confirm the rule does what you meant.
6.  Click **Save**. The event appears in the list.

![The Create Event dialog with name, Gregorian recurrence, month, day and duration marked](/help/img/guide-ps-events-2-form.png)

The Create Event dialog. 1 is the English name (step 2), 2 the Gregorian recurrence tab (step 3), 3 the month, 4 the day and 5 the duration in days (step 4). Save, step 6, is at the foot of the dialog.

![The Events list with the Create event button, the Type menu and the sort menu marked](/help/img/guide-ps-events-1-list.png)

![The Events list showing the new Founders Day event](/help/img/guide-ps-events-3-saved.png)

The Events list. In the first picture, 1 is the Create event button, 2 the Type menu and 3 the sort menu. In the second, the new event appears with its rule underneath.

## Recurrence types

| Type | What you enter | Example |
| --- | --- | --- |
| **Gregorian** | **Month**, **Day**, **Duration (days)** | December 25 |
| **Hijri** | **Hijri month**, **Start day**, **End day** (Islamic calendar, months 1 to 12) | Muharram 10 |
| **Relative** | **Month**, **Week** (**1st**, **2nd**, **3rd**, **4th** or **Last**), **Day of week**, **Duration (days)** | 4th Thursday of November |
| **Custom** | No rule. Save the event first, then add each year's dates by hand under **Custom instances** with **Start date**, **End date**, **Year (Gregorian)**, an optional **Year (Hijri, optional)** and **Notes**, using **Add instance**. Use **Remove** to delete one. | A fiscal period that moves every year |

## Edit, deactivate or delete an event

Open an event's menu (the three dots at the end of its row):

-   **Edit event** opens the same dialog.
-   **Deactivate** hides the event from filter pickers without deleting it. Filters that offered only this event stop resolving. A confirmation asks first. The menu item then reads **Activate**, which brings it back.
-   **Delete permanently** removes the event and all its computed dates. It cannot be undone. If a filter still offers the event, the dialog reads "Can't delete this event", lists those filters and offers **Deactivate instead**.

## Key Behaviors

-   A filter of the **Seasonal** category chooses which events it offers on its **Events** step, so a change here shows up in every filter that uses the event.
-   Deleting is refused while a filter offers the event; deactivating is always allowed.
-   Saved viewer selections that name a deleted event are not blocked from deletion; the viewer can clear the selection.

## Notes / Limitations

-   Leaving **Name (Arabic)** or **Description** blank when you edit does not clear a value that was saved earlier.
-   A Gregorian instance date must fall between 1924 and 2077, and a Hijri one between 1343 and 1500.
