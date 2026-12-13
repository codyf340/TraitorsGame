const users = [{id: 'user1', winnerPickId: 'hg-1'}];
const user = {id: 'user2', winnerPickId: 'hg-1'};
const takenBy = users.find(u => u.winnerPickId === user.winnerPickId && u.id !== user.id);
console.log(takenBy);
