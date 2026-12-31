CREATE TABLE `album` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `albumName` varchar(2500) DEFAULT NULL,
  `releaseDate` datetime NOT NULL,
  `genres` varchar(512) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `averageRating` float DEFAULT NULL,
  `coverLink` varchar(512) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `userAdded` int(11) NOT NULL,
  `controversy` int(11) DEFAULT NULL,
  `addedDate` date DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `userAdded` (`userAdded`),
  FULLTEXT KEY `albumName` (`albumName`),
  FULLTEXT KEY `albumName_ft` (`albumName`),
  CONSTRAINT `album_ibfk_1` FOREIGN KEY (`userAdded`) REFERENCES `user` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2977 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `albumToArtist` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `artistId` int(11) NOT NULL,
  `albumId` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `artistId` (`artistId`),
  KEY `albumId` (`albumId`),
  CONSTRAINT `albumToArtist_ibfk_1` FOREIGN KEY (`artistId`) REFERENCES `artist` (`id`),
  CONSTRAINT `albumToArtist_ibfk_2` FOREIGN KEY (`albumId`) REFERENCES `album` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3583 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `artist` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `artistName` varchar(256) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  PRIMARY KEY (`id`),
  FULLTEXT KEY `artistName` (`artistName`),
  FULLTEXT KEY `artistName_ft` (`artistName`)
) ENGINE=InnoDB AUTO_INCREMENT=2093 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `comment` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `userId` int(11) NOT NULL,
  `albumId` int(11) NOT NULL,
  `text` text DEFAULT NULL,
  `date` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `userId` (`userId`),
  KEY `albumId` (`albumId`),
  CONSTRAINT `comment_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `user` (`id`),
  CONSTRAINT `comment_ibfk_2` FOREIGN KEY (`albumId`) REFERENCES `album` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=37 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `rating` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `userId` int(11) NOT NULL,
  `albumId` int(11) NOT NULL,
  `score` float NOT NULL,
  `dateOfRating` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `userId` (`userId`),
  KEY `albumId` (`albumId`),
  CONSTRAINT `rating_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `user` (`id`),
  CONSTRAINT `rating_ibfk_2` FOREIGN KEY (`albumId`) REFERENCES `album` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4457 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `recommend` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `recommenderId` int(11) NOT NULL,
  `recommendeeId` int(11) NOT NULL,
  `albumId` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `recommenderId` (`recommenderId`),
  KEY `recommendeeId` (`recommendeeId`),
  KEY `albumId` (`albumId`),
  CONSTRAINT `recommend_ibfk_1` FOREIGN KEY (`recommenderId`) REFERENCES `user` (`id`),
  CONSTRAINT `recommend_ibfk_2` FOREIGN KEY (`recommendeeId`) REFERENCES `user` (`id`),
  CONSTRAINT `recommend_ibfk_3` FOREIGN KEY (`albumId`) REFERENCES `album` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=248 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `remember` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `userId` int(11) NOT NULL,
  `albumId` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `userId` (`userId`),
  KEY `albumId` (`albumId`),
  CONSTRAINT `remember_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `user` (`id`),
  CONSTRAINT `remember_ibfk_2` FOREIGN KEY (`albumId`) REFERENCES `album` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=1086 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `user` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `userName` varchar(64) NOT NULL,
  `normalization` double DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `session` (
  `id` char(64) NOT NULL,
  `userId` int(11) NOT NULL,
  `expiresAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `userId` (`userId`),
  CONSTRAINT `session_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

