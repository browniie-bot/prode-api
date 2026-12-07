const { initializeApp, cert } = require('firebase-admin/app');
const { getMessaging } = require('firebase-admin/messaging');

const serviceAccount = require('../firebase-service.json');

initializeApp({
  credential: cert(serviceAccount),
});

const sendFCM = (message, type) => {
  if (type === 'UNIQUE') {
    getMessaging().send(message);
  } else if (type === 'MANY') {
    getMessaging().sendEachForMulticast(message);
  } else if (type === 'LIST') {
    getMessaging().sendEach(message);
  }
};

const generateTemplate = (type, data) => {
  let template;
  if (type === 'CORRECT_PREDICTION') {
    template = {
      title: 'You have earned new points!',
      body: `${data.match} prediction was correct. You earned ${data.points} points`,
    };
  }
  return template;
};

const sendNotification = (type, data) => {
  if (type === 'CORRECT_PREDICTION') {
    const notifications = [];
    Object.keys(data.notifications).forEach((notification) => {
      data.notifications[notification].forEach((token) => {
        notifications.push({
          notification: generateTemplate('CORRECT_PREDICTION', {
            match: data.match,
            points: notification,
          }),
          data: {
            type: 'NEW_POINTS',
            points: notification,
            match: data.match,
          },
          token,
        });
      });
    });
    sendFCM(notifications, 'LIST');
  } else {
    const message = {
      notification: generateTemplate(type, data),
      token: data.token,
    };
    sendFCM(message, 'UNIQUE');
  }
};

module.exports = { sendNotification };
