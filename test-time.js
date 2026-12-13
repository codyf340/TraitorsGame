const getNextShowTime = () => {
    const now = new Date();
    // Schedule: Sun 10pm ET, Wed 8pm ET, Thu 9pm ET
    // EDT is UTC-4
    const shows = [
        { day: 0, hour: 22, minute: 0, label: 'Nominations' }, 
        { day: 3, hour: 20, minute: 0, label: 'Veto Ceremony' }, 
        { day: 4, hour: 21, minute: 0, label: 'Live Eviction' }, 
    ];

    let nextShow = { date: 0, label: '' };
    let minDiff = Infinity;

    shows.forEach(show => {
        // Convert ET to UTC (EDT = UTC-4)
        let targetDayUTC = show.day;
        let targetHourUTC = show.hour + 4; 
        
        if (targetHourUTC >= 24) {
            targetHourUTC -= 24;
            targetDayUTC = (targetDayUTC + 1) % 7;
        }

        const target = new Date();
        target.setUTCHours(targetHourUTC, show.minute, 0, 0);
        const diffDays = (targetDayUTC + 7 - target.getUTCDay()) % 7;
        target.setUTCDate(target.getUTCDate() + diffDays);
        if (target.getTime() < now.getTime()) {
           target.setUTCDate(target.getUTCDate() + 7);
        }
        const diff = target.getTime() - now.getTime();
        
        if (diff < minDiff) {
            minDiff = diff;
            nextShow = { date: target.getTime(), label: show.label };
        }
    });
    return nextShow;
};
console.log(getNextShowTime());
console.log((getNextShowTime().date - Date.now()) / (1000 * 60 * 60 * 24));
