const params = self.location.search + self.location.hash;

try {
    const popupData = await vAPI.messaging.send('popupPanel', {
        what: 'getPopupData',
    });
    const popup = popupData?.popupInterface === 'classic'
        ? 'popup-fenix.html'
        : 'popup-filterium.html';
    self.location.replace(popup + params);
} catch {
    self.location.replace('popup-filterium.html' + params);
}
