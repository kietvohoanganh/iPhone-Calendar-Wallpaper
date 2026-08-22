const CONFIG = {
  overlayOpacity: 0.55,
  maxAgendaItems: 7, 
  maxWeekBars: 4,
  cornerRadius: 12,
  fontScale: 1.0,
  spacing: { section: 0.05, item: 0.035, tight: 0.015 },
  margins: { x: 0.10, top: 0.42, bottom: 0.05 },
  colors: {
    textPrimary: new Color("#FFFFFF", 1.0),
    textSecondary: new Color("#EBEBEB", 0.7),
    textMuted: new Color("#A0A0A0", 0.6),
    highlight: new Color("#FFFFFF", 0.15),
    glass: new Color("#000000", 1.0),
    accent: new Color("#0A84FF", 1.0)
  }
};

// --- Custom Task Color Palette ---
const TASK_COLORS = [
  new Color("#FF3B30", 1.0), // iOS Red
  new Color("#FF9500", 1.0), // iOS Orange
  new Color("#34C759", 1.0), // iOS Green
  new Color("#5AC8FA", 1.0), // iOS Light Blue
  new Color("#007AFF", 1.0), // iOS Blue
  new Color("#5856D6", 1.0), // iOS Purple
  new Color("#FF2D55", 1.0)  // iOS Pink
];

// --- System Metrics ---
const SCREEN_RES = Device.screenResolution();
const SCREEN_W = SCREEN_RES.width;
const SCREEN_H = SCREEN_RES.height;
const MARGIN_X = SCREEN_W * CONFIG.margins.x;
const USABLE_W = SCREEN_W - (MARGIN_X * 2);
const SCALE_UNIT = SCREEN_W; 

// --- Typography Engine ---
const scaleFont = (baseSizeRatio) => Math.round(SCALE_UNIT * baseSizeRatio * CONFIG.fontScale);

const FONTS = {
  header: Font.semiboldSystemFont(scaleFont(0.045)),
  bodyBold: Font.boldSystemFont(scaleFont(0.035)),
  body: Font.mediumSystemFont(scaleFont(0.035)),
  smallBold: Font.boldSystemFont(scaleFont(0.028))
};

// --- Utilities ---
const isSameDay = (d1, d2) => 
  d1.getFullYear() === d2.getFullYear() &&
  d1.getMonth() === d2.getMonth() &&
  d1.getDate() === d2.getDate();

const formatTime = (date) => date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
const truncateText = (text, maxLength) => text.length <= maxLength ? text : text.substring(0, maxLength - 3) + "...";

// --- Drawing Primitives ---
const canvas = new DrawContext();
canvas.size = new Size(SCREEN_W, SCREEN_H);
canvas.respectScreenScale = false; 
canvas.opaque = true;

function aspectFill(image, targetW, targetH) {
  const imgW = image.size.width;
  const imgH = image.size.height;
  const scale = Math.max(targetW / imgW, targetH / imgH);
  
  const drawW = imgW * scale;
  const drawH = imgH * scale;
  const x = (targetW - drawW) / 2;
  const y = (targetH - drawH) / 2;
  
  canvas.drawImageInRect(image, new Rect(x, y, drawW, drawH));
}

function drawRoundedRect(rect, radius, color) {
  const path = new Path();
  path.addRoundedRect(rect, radius, radius);
  canvas.addPath(path);
  canvas.setFillColor(color);
  canvas.fillPath();
}

function drawText(text, rect, font, color, alignment = "left") {
  canvas.setFont(font);
  canvas.setTextColor(color);
  if (alignment === "center") canvas.setTextAlignedCenter();
  else if (alignment === "right") canvas.setTextAlignedRight();
  else canvas.setTextAlignedLeft();
  canvas.drawTextInRect(text, rect);
}

// --- Main Components ---
function renderBackground() {
  let fm = FileManager.iCloud();
  let bgPath = fm.joinPath(fm.documentsDirectory(), "background.png");
  
  if (!fm.fileExists(bgPath)) {
    fm = FileManager.local();
    bgPath = fm.joinPath(fm.documentsDirectory(), "background.png");
  }
  
  if (fm.fileExists(bgPath)) {
    aspectFill(fm.readImage(bgPath), SCREEN_W, SCREEN_H);
  } else {
    canvas.setFillColor(new Color("#1C1C1E", 1));
    canvas.fillRect(new Rect(0, 0, SCREEN_W, SCREEN_H));
  }
  
  CONFIG.overlayOpacity = Device.isUsingDarkAppearance() ? 0.6 : 0.4;
  canvas.setFillColor(new Color(CONFIG.colors.glass.hex, CONFIG.overlayOpacity));
  canvas.fillRect(new Rect(0, 0, SCREEN_W, SCREEN_H));
}

function renderWeekGrid(startY, now, allEvents) {
  const colW = USABLE_W / 7;
  const dayHeight = SCREEN_H * 0.035;
  const dateHeight = SCREEN_H * 0.045;
  const barHeight = SCREEN_H * 0.006;
  const barSpacing = SCREEN_H * 0.008;
  
  for (let i = 0; i < 7; i++) {
    let loopDate = new Date(now);
    loopDate.setDate(now.getDate() + i);
    
    let isToday = i === 0;
    let colX = MARGIN_X + (i * colW);
    let dayStr = loopDate.toLocaleDateString("en-US", { weekday: 'short' }).toUpperCase();
    let dateStr = loopDate.getDate().toString();
    
    let primaryColor = isToday ? CONFIG.colors.textPrimary : CONFIG.colors.textSecondary;
    let secondaryColor = isToday ? CONFIG.colors.textPrimary : CONFIG.colors.textMuted;
    
    if (isToday) {
      let pillRect = new Rect(colX + (colW * 0.1), startY - (SCREEN_H * 0.01), colW * 0.8, dayHeight + dateHeight + (SCREEN_H * 0.02));
      drawRoundedRect(pillRect, CONFIG.cornerRadius, CONFIG.colors.highlight);
    }
    
    drawText(dayStr, new Rect(colX, startY, colW, dayHeight), FONTS.smallBold, secondaryColor, "center");
    drawText(dateStr, new Rect(colX, startY + dayHeight, colW, dateHeight), FONTS.bodyBold, primaryColor, "center");
    
    let eventsForDay = allEvents.filter(e => isSameDay(new Date(e.startDate), loopDate));
    let barsY = startY + dayHeight + dateHeight + (SCREEN_H * 0.025);
    
    for (let j = 0; j < Math.min(eventsForDay.length, CONFIG.maxWeekBars); j++) {
      let barW = colW * 0.5;
      let barX = colX + (colW - barW) / 2;
      
      // Pulls the globally assigned color for consistency
      let eventColor = eventsForDay[j].customColor;
      
      drawRoundedRect(new Rect(barX, barsY, barW, barHeight), barHeight / 2, eventColor);
      barsY += barSpacing;
    }
  }
  return startY + dayHeight + dateHeight + (SCREEN_H * 0.1);
}

function renderAgenda(startY, now, allEvents) {
  let currentY = startY;
  drawText("UPCOMING", new Rect(MARGIN_X, currentY, USABLE_W, SCREEN_H * 0.05), FONTS.header, CONFIG.colors.textPrimary);
  currentY += SCREEN_H * CONFIG.spacing.item;
  
  let upcomingEvents = allEvents.filter(e => new Date(e.endDate) > now)
                                .slice(0, CONFIG.maxAgendaItems);
  
  if (upcomingEvents.length === 0) {
    drawText("No upcoming events.", new Rect(MARGIN_X, currentY, USABLE_W, SCREEN_H * 0.05), FONTS.body, CONFIG.colors.textMuted);
    return currentY + (SCREEN_H * 0.05);
  }
  
  const timeColW = USABLE_W * 0.30; 
  const titleColX = MARGIN_X + timeColW + (USABLE_W * 0.04);
  const titleColW = USABLE_W * 0.66;
  
  let tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  upcomingEvents.forEach((e) => {
    let startD = new Date(e.startDate);
    let endD = new Date(e.endDate);
    
    let isToday = isSameDay(startD, now);
    let isTomorrow = isSameDay(startD, tomorrow);
    let isOngoing = (now >= startD && now <= endD && !e.isAllDay);
    
    let timeStr = isToday ? (e.isAllDay ? "All Day" : `${formatTime(startD)} - ${formatTime(endD)}`) :
                  isTomorrow ? (e.isAllDay ? "Tmrw All Day" : `Tmrw ${formatTime(startD)}`) :
                  (e.isAllDay ? `${startD.toLocaleDateString("en-US", { weekday: 'short' })} All Day` : `${startD.toLocaleDateString("en-US", { weekday: 'short' })} ${formatTime(startD)}`);
    
    let titleStr = truncateText(e.title, 35);
    
    // Pulls the globally assigned color for consistency
    let eventColor = e.customColor;
    
    let titleColor = isOngoing ? CONFIG.colors.textPrimary : eventColor;
    let timeColor = isOngoing ? CONFIG.colors.textPrimary : CONFIG.colors.textSecondary;
    
    if (isOngoing) {
      let rowRect = new Rect(MARGIN_X - (SCREEN_W * 0.02), currentY - (SCREEN_H * 0.005), USABLE_W + (SCREEN_W * 0.04), SCREEN_H * 0.045);
      drawRoundedRect(rowRect, 8, eventColor);
      timeColor = new Color("#FFFFFF", 0.9);
      titleColor = new Color("#FFFFFF", 1.0);
    }
    
    drawText(timeStr, new Rect(MARGIN_X, currentY, timeColW, SCREEN_H * 0.04), FONTS.smallBold, timeColor);
    drawText(titleStr, new Rect(titleColX, currentY, titleColW, SCREEN_H * 0.04), FONTS.bodyBold, titleColor);
    
    currentY += SCREEN_H * CONFIG.spacing.item;
  });
}

// --- Execution Engine ---
(async function executeRenderer() {
  try {
    const now = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(now.getDate() + 7);
    
    const allEvents = await CalendarEvent.between(now, nextWeek);
    
    // Sort all events chronologically first, then permanently attach a color to each
    allEvents.sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
    allEvents.forEach((e, index) => {
      e.customColor = TASK_COLORS[index % TASK_COLORS.length];
    });
    
    renderBackground();
    let cursorY = SCREEN_H * CONFIG.margins.top;
    cursorY = renderWeekGrid(cursorY, now, allEvents);
    renderAgenda(cursorY, now, allEvents);
    
    Script.setShortcutOutput(Data.fromPNG(canvas.getImage()).toBase64String());
  } catch (error) {
    console.error(`Rendering failed: ${error.message}`);
    Script.setShortcutOutput(""); // Prevents shortcuts from breaking entirely on failure
  } finally {
    Script.complete();
  }
})();