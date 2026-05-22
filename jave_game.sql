-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: May 22, 2026 at 05:07 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `jave_game`
--

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `gender` varchar(20) NOT NULL,
  `birthdate` date NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `play_time` int(11) DEFAULT 0 COMMENT 'เวลาเล่นเป็นวินาที',
  `current_level` int(11) DEFAULT 0 COMMENT 'ด่านที่ไปถึง'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `password`, `gender`, `birthdate`, `created_at`, `play_time`, `current_level`) VALUES
(1, 'dollar', '$2y$10$SwRFY3rXssZcDYW892epheIrl0Zflop4y/GqgiUSqC1AbH8HVCVF.', 'male', '2007-10-13', '2026-01-13 05:21:51', 85922, 3),
(2, 'dollar2', '$2y$10$PxqhhB/SL0klAbHEIM86U.35u1I25yoBzHg/1Pdk0HC7lgeOLDhg6', 'other', '2007-10-13', '2026-01-14 13:12:39', 0, 0),
(3, '111', '$2y$10$nx7e3SJKY0YY0T8jPHM2Sea9NxLywQXmGZ8tbPc0Sv2UoHBl6i7mC', 'male', '2005-02-16', '2026-01-16 10:12:27', 216, 0),
(4, '159', '$2y$10$nKSuKSqOrpuMScmQHxNr3eIfBBIQ4MJWTKsMWjuSF4.1g76bU4XPS', 'other', '2013-01-18', '2026-01-18 04:38:33', 6508, 3);

-- --------------------------------------------------------

--
-- Table structure for table `user_progress`
--

CREATE TABLE `user_progress` (
  `user_id` int(11) NOT NULL,
  `level_number` int(11) NOT NULL,
  `stars` int(11) DEFAULT 0,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `user_progress`
--

INSERT INTO `user_progress` (`user_id`, `level_number`, `stars`, `updated_at`) VALUES
(1, 2, 3, '2026-01-17 10:09:21'),
(4, 1, 3, '2026-01-18 04:42:58'),
(4, 2, 3, '2026-01-18 04:53:48'),
(4, 3, 1, '2026-01-18 04:50:21');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD KEY `idx_username` (`username`);

--
-- Indexes for table `user_progress`
--
ALTER TABLE `user_progress`
  ADD PRIMARY KEY (`user_id`,`level_number`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `user_progress`
--
ALTER TABLE `user_progress`
  ADD CONSTRAINT `user_progress_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
