export const accessories = [
  { id: 'cap', name: 'Mũ lưỡi trai', icon: '🧢', price: 10 },
  { id: 'hat', name: 'Mũ thám hiểm', icon: '🤠', price: 25 },
  { id: 'crown', name: 'Vương miện', icon: '👑', price: 50 }
];

export function missions(profile) {
  return [
    ['Trả lời đúng', profile.correct, profile.target],
    ['Đúng liên tiếp', profile.peak, 3],
    ['Hoàn thành trò chơi', profile.rounds, 1]
  ];
}

export function advanceProfile(previous, event, day) {
  const profile = {
    coins: 0, best: {}, passed: [], owned: [], equipped: '', meals: 0, record: 0,
    ...previous
  };
  if (profile.day !== day) {
    Object.assign(profile, {
      target: Math.min(15, 5 + Math.floor(profile.record / 5)),
      day, correct: 0, peak: 0, combo: 0, rounds: 0, claimed: false, session: false
    });
  }
  let xp = 0;
  let message = '';
  switch (event.type) {
    case 'answer':
      profile.combo = event.correct ? profile.combo + 1 : 0;
      if (event.correct) {
        profile.correct++;
        profile.peak = Math.max(profile.peak, profile.combo);
        profile.record = Math.max(profile.record, profile.combo);
        profile.coins++;
        xp = 2 + Math.min(5, Math.floor(profile.combo / 3));
        message = 'Đúng liên tiếp ×' + profile.combo + ' · +1 xu';
      }
      break;
    case 'game': {
      const { id, correct, total } = event;
      if (!id || !(total > 0) || !(correct >= 0 && correct <= total)) break;
      profile.rounds++;
      const score = Math.round(100 * correct / total);
      profile.best = { ...profile.best, [id]: Math.max(score, profile.best[id] || 0) };
      if (score >= 70 && !profile.passed.includes(id)) {
        profile.passed = [...profile.passed, id];
        xp = id.endsWith('-boss') ? 50 : 10;
        profile.coins += xp / 2;
        message = 'Vượt thử thách · +' + xp / 2 + ' xu';
      }
      break;
    }
    case 'session':
      if (!profile.session) {
        profile.session = true;
        profile.coins += 15;
        xp = 30;
        message = 'Hoàn thành phiên học · +15 xu';
      }
      break;
    case 'chest':
      if (!profile.claimed && missions(profile).every(([, value, goal]) => value >= goal)) {
        profile.claimed = true;
        profile.coins += 20;
        xp = 25;
        message = 'Đã mở rương · +20 xu';
      }
      break;
    case 'feed':
      if (profile.coins >= 3) {
        profile.meals++;
        profile.coins -= 3;
        message = 'Fuchs đã ăn no!';
      }
      break;
    case 'equip': {
      const item = accessories.find(option => option.id === event.id);
      if (!item) break;
      if (!profile.owned.includes(item.id)) {
        if (profile.coins < item.price) break;
        profile.coins -= item.price;
        profile.owned = [...profile.owned, item.id];
      }
      profile.equipped = profile.equipped === item.id ? '' : item.id;
      break;
    }
  }
  return { profile, xp, message };
}
