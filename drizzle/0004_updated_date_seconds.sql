-- The old sync script stored milliseconds in a column the app reads and writes as seconds.
UPDATE `themes` SET `updatedDate` = `updatedDate` / 1000 WHERE `updatedDate` > 100000000000;
