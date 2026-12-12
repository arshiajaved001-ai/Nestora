-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 12, 2026 at 10:38 AM
-- Server version: 10.11.19-MariaDB
-- PHP Version: 8.5.13

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `nestora_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `cities`
--

CREATE TABLE `cities` (
  `id` int(11) NOT NULL,
  `city_name` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `cities`
--

INSERT INTO `cities` (`id`, `city_name`) VALUES
(1, 'Islamabad'),
(2, 'Rawalpindi'),
(3, 'Lahore'),
(4, 'Karachi'),
(5, 'Peshawar');

-- --------------------------------------------------------

--
-- Table structure for table `favourites`
--

CREATE TABLE `favourites` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `property_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `inquiries`
--

CREATE TABLE `inquiries` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `property_id` int(11) DEFAULT NULL,
  `message` text DEFAULT NULL,
  `status` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `properties`
--

CREATE TABLE `properties` (
  `id` int(11) NOT NULL,
  `title` varchar(150) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(12,2) DEFAULT NULL,
  `property_type` varchar(50) DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL,
  `city_id` int(11) DEFAULT NULL,
  `bedrooms` int(11) DEFAULT NULL,
  `bathrooms` int(11) DEFAULT NULL,
  `area` int(11) DEFAULT NULL,
  `user_id` int(11) DEFAULT NULL,
  `area_unit` varchar(50) DEFAULT 'Square Feet'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `properties`
--

INSERT INTO `properties` (`id`, `title`, `description`, `price`, `property_type`, `address`, `city_id`, `bedrooms`, `bathrooms`, `area`, `user_id`, `area_unit`) VALUES
(2, 'Luxury House in Islamabad', 'Beautiful house with modern design and spacious rooms.', 25000000.00, 'House', 'DHA Phase 2, Islamabad', 1, 5, 4, 2500, NULL, 'Square Feet'),
(3, 'Test Property', 'Testing Nestora property submission', 15000000.00, 'House', 'Bahria Town Rawalpindi', 2, 4, 3, 2000, NULL, 'Square Feet'),
(5, 'Luxury Apartment in Islamabad', 'Beautiful modern apartment with spacious rooms.', 12000000.00, 'Apartment', 'F-11 Markaz', 1, 2, 2, 1200, NULL, 'Square Feet'),
(6, 'Premium Residential Plot in Karachi', 'Ideal residential plot in a well-developed housing society.', 8000000.00, 'Plot', 'Bahria Town Karachi', 4, 0, 0, 250, NULL, 'Square Feet'),
(7, 'Luxury Apartment in Lahore', 'Beautiful modern apartment with spacious rooms, stylish kitchen, attached bathrooms and secure parking. Located in a prime area of Lahore.', 18000000.00, 'Apartment', 'DHA Phase 6, Lahore', 3, 3, 2, 0, NULL, 'Square Feet'),
(8, 'Modern Apartment in Lahore', 'Beautiful modern apartment with spacious bedrooms, stylish lounge, modern kitchen and secure parking. Located in a peaceful residential area.', 22000000.00, 'Apartment', 'Bahria Town, Lahore', 3, 3, 3, 0, NULL, 'Square Feet'),
(9, 'Prime Residential Plot in Bahria Town', 'A beautiful residential plot located in a prime area of Bahria Town Lahore. Ideal for building your dream home with access to modern facilities.', 12000000.00, 'House', 'Sector C, Bahria Town, Lahore', 3, 0, 0, 2250, NULL, 'Square Feet'),
(10, 'Luxury Family House in Peshawar', 'A beautiful double-storey family house featuring spacious bedrooms, modern kitchen, elegant living area, attached bathrooms and car parking. Located in a peaceful residential area of Peshawar.', 25000000.00, 'House', 'Hayatabad Phase 3, Peshawar', 5, 5, 4, 2367, NULL, 'Square Feet');

-- --------------------------------------------------------

--
-- Table structure for table `property_amenities`
--

CREATE TABLE `property_amenities` (
  `id` int(11) NOT NULL,
  `property_id` int(11) NOT NULL,
  `amenity_name` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `property_amenities`
--

INSERT INTO `property_amenities` (`id`, `property_id`, `amenity_name`) VALUES
(5, 8, 'Car Parking'),
(4, 8, 'Electric Meter'),
(2, 8, 'Electricity Connection'),
(3, 8, 'Gas Connection'),
(6, 8, 'Security / CCTV'),
(1, 8, 'Water Supply'),
(12, 10, 'Boundary Wall'),
(11, 10, 'Car Parking'),
(10, 10, 'Electric Meter'),
(8, 10, 'Electricity Connection'),
(9, 10, 'Gas Connection'),
(7, 10, 'Water Supply');

-- --------------------------------------------------------

--
-- Table structure for table `property_images`
--

CREATE TABLE `property_images` (
  `id` int(11) NOT NULL,
  `property_id` int(11) DEFAULT NULL,
  `image_url` varchar(255) DEFAULT NULL,
  `image_label` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `property_images`
--

INSERT INTO `property_images` (`id`, `property_id`, `image_url`, `image_label`) VALUES
(1, 9, '/uploads/1797008545843-542779926.jpg', NULL),
(2, 9, '/uploads/1797008545934-751303480.webp', NULL),
(3, 9, '/uploads/1797008545937-29862723.webp', NULL),
(4, 10, '/uploads/1797048757048-337834953.webp', 'outside area'),
(5, 10, '/uploads/1797048757058-337639009.jpg', 'car parking'),
(6, 10, '/uploads/1797048757062-639054181.avif', 'lounge'),
(7, 10, '/uploads/1797048757140-908679081.webp', 'bedroom'),
(8, 10, '/uploads/1797048757141-359955746.webp', 'kitchen');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(100) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  `role` varchar(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `role`) VALUES
(1, 'Test User', 'test@nestora.com', '$2b$10$hBYt2CjEVlgtNmOpHudnBuCDDBjBFq.P0HMm76p03hDj8M6ROJ2ni', 'user'),
(2, 'Arshia Javed', 'arshiajaved001@gmail.com', '$2b$10$88PpkKQAcB6uqWiP/FBif.FBdLIDRIQ9pCqjpYwJl/4CgqODzI2He', 'user');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `cities`
--
ALTER TABLE `cities`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `favourites`
--
ALTER TABLE `favourites`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `property_id` (`property_id`);

--
-- Indexes for table `inquiries`
--
ALTER TABLE `inquiries`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `property_id` (`property_id`);

--
-- Indexes for table `properties`
--
ALTER TABLE `properties`
  ADD PRIMARY KEY (`id`),
  ADD KEY `city_id` (`city_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `property_amenities`
--
ALTER TABLE `property_amenities`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `property_id` (`property_id`,`amenity_name`);

--
-- Indexes for table `property_images`
--
ALTER TABLE `property_images`
  ADD PRIMARY KEY (`id`),
  ADD KEY `property_id` (`property_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `cities`
--
ALTER TABLE `cities`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `favourites`
--
ALTER TABLE `favourites`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `inquiries`
--
ALTER TABLE `inquiries`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `properties`
--
ALTER TABLE `properties`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `property_amenities`
--
ALTER TABLE `property_amenities`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `property_images`
--
ALTER TABLE `property_images`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `favourites`
--
ALTER TABLE `favourites`
  ADD CONSTRAINT `favourites_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `favourites_ibfk_2` FOREIGN KEY (`property_id`) REFERENCES `properties` (`id`);

--
-- Constraints for table `inquiries`
--
ALTER TABLE `inquiries`
  ADD CONSTRAINT `inquiries_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `inquiries_ibfk_2` FOREIGN KEY (`property_id`) REFERENCES `properties` (`id`);

--
-- Constraints for table `properties`
--
ALTER TABLE `properties`
  ADD CONSTRAINT `properties_ibfk_1` FOREIGN KEY (`city_id`) REFERENCES `cities` (`id`),
  ADD CONSTRAINT `properties_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `property_amenities`
--
ALTER TABLE `property_amenities`
  ADD CONSTRAINT `property_amenities_ibfk_1` FOREIGN KEY (`property_id`) REFERENCES `properties` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `property_images`
--
ALTER TABLE `property_images`
  ADD CONSTRAINT `property_images_ibfk_1` FOREIGN KEY (`property_id`) REFERENCES `properties` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
