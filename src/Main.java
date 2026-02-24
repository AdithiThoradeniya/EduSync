import java.util.Scanner; // To get inputs from the user
import java.util.Arrays; // For array operations
import java.util.Comparator; // To compare student names during sorting
import java.io.FileReader; // To read files
import java.io.FileWriter; // To write in files
import java.io.IOException; // To handling IO exceptions
import java.io.FileNotFoundException; // To handling file not found exception

public class Main {
    private static final int maxCapacity = 100; //Maximum number of students cannot be changed
    private static Student[] students = new Student[maxCapacity]; // Creates an array to store 100 student details
    private static int studentCount = 0;

    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        while (true) {
            System.out.println("1. Check available seats");
            System.out.println("2. Register student (with ID)");
            System.out.println("3. Delete student");
            System.out.println("4. Find student (with student ID)");
            System.out.println("5. Store student details into a file");
            System.out.println("6. Load Student details from the file to the system");
            System.out.println("7. View the list of students based on their names");
            System.out.println("8. Student Details");
            System.out.println("9. Exit");
            System.out.print("Enter your choice: "); // Allows user to input their choice
            int choice = input.nextInt();
            input.nextLine();

            switch (choice) {
                case 1:
                    checkAvailableSeats();
                    break;
                case 2:
                    registerStudent(input);
                    break;
                case 3:
                    deleteStudent(input);
                    break;
                case 4:
                    findStudent(input);
                    break;
                case 5:
                    storeDetailsInFile();
                    break;
                case 6:
                    loadDetails();
                    break;
                case 7:
                    viewStudents();
                    break;
                case 8:
                    totalStudentDetails(input);
                    break;
                case 9:
                    System.out.println("Successfully exited!");
                    System.exit(0);
                    break;
                default:
                    System.out.println("Invalid input. Please try again!");
            }
        }
    }

    public static void checkAvailableSeats() { // Method to check available seats
        int availableSeats = maxCapacity - studentCount;
        System.out.println("Number of available seats = " + availableSeats);
    }

    public static void registerStudent(Scanner input) { // Method to register a new student
        if (studentCount >= maxCapacity) { // Checks if there are seats available
            System.out.println("Sorry! No seats available.");
            return;
        }

        String id;
        while (true) {
            System.out.print("Enter student ID: "); // Input new student details
            id = input.nextLine().trim();

            if (id.length() == 8) { // Check if the ID has 8 characters
                break;
            } else {
                System.out.println("Invalid! Student ID must contain 8 characters");
            }
        }

        System.out.print("Enter student name: ");
        String name = input.nextLine();

        students[studentCount++] = new Student(id, name);
        System.out.println("Registered Successfully!"); // Message of completion
    }

    public static void deleteStudent(Scanner input) { // Method to delete a student from the array
        if (studentCount > 0) { // Checks if there are students registered
            String id;
            while (true) {
                System.out.print("Enter student ID: "); // Input new student details
                id = input.nextLine().trim();

                if (id.length() == 8) { // Check if the ID has 8 characters
                    break;
                } else {
                    System.out.println("Invalid! Student ID must contain 8 characters");
                }
            }

            for (int i = 0; i < studentCount; i++) { // Iterate through the students array
                if (students[i].getId().equals(id)) { // Checks if the Student id entered exists
                    students[i] = students[studentCount - 1]; // Moves the entered Student id to the last position
                    students[studentCount - 1] = null; // Removes the last Student id from the array
                    studentCount--; // Reduces the student count by 1
                    System.out.println("Deleted Successfully!"); // Message of completion
                    return;
                }
            }
            System.out.println("Invalid Student ID.");
        } else {
            System.out.println("No students registered yet!");
        }
    }

    public static void findStudent(Scanner input) { // Method to find a student
        if (studentCount > 0) { // Checks if there are students registered
            String id;
            while (true) {
                System.out.print("Enter student ID: "); // Input new student details
                id = input.nextLine().trim();

                if (id.length() == 8) { // Check if the ID has 8 characters
                    break;
                } else {
                    System.out.println("Invalid! Student ID must contain 8 characters");
                }
            }

            for (int i = 0; i < studentCount; i++) { // Iterate through the students array
                if (students[i].getId().equals(id)) { // Finds the entered Student id in the students array
                    System.out.println("Student details: " + students[i]); // Prints student details
                    return;
                }
            }
            System.out.println("Invalid Student ID.");
        } else {
            System.out.println("No students registered yet!");
        }
    }

    public static void storeDetailsInFile() { // Method to transfer data from array to a text file
        try (FileWriter writer = new FileWriter("students.txt")) {
            for (int i = 0; i < studentCount; i++) {
                writer.write(students[i].toString() + "\n"); // Add a new line after each student record
            }
            System.out.println("Details stored in text file successfully!"); // Message of completion
        } catch (IOException e) {
            System.err.println("Error writing to file: " + e.getMessage());
        }
    }

    public static void loadDetails() { // Method to transfer data from the text file back to the system
        try (FileReader reader = new FileReader("students.txt");
             Scanner input = new Scanner(reader)) {
            int index = 0;
            while (input.hasNextLine()) {
                String line = input.nextLine();
                String[] parts = line.split(":"); // Divides the line by colon
                if (parts.length >= 3) { // Ensures there are at least two parts
                    String id = parts[0].trim(); // Extract and trim student ID
                    String name = parts[1].trim(); // Extract and trim student name
                    String[] marks = parts[2].trim().replace("[", "").replace("]", "").split(",");
                    if (marks.length == 3) { // Ensure there are exactly 3 module marks
                        Student student = new Student(id, name); // Create a new Student object
                        student.setModules(0, Integer.parseInt(marks[0].trim()));
                        student.setModules(1, Integer.parseInt(marks[1].trim()));
                        student.setModules(2, Integer.parseInt(marks[2].trim()));
                        students[index++] = student; // Add student to the array and increment index
                    }
                }
            }
            studentCount = index; // Update student count after loading data
            System.out.println("Details loaded to the array successfully!"); // Message of completion
        } catch (FileNotFoundException e) {
            System.err.println("File not found: " + e.getMessage());
        } catch (IOException e) {
            System.err.println("Error reading file: " + e.getMessage());
        }
    }

    public static void viewStudents() { // Method to view all student details sorted alphabetically
        if (studentCount == 0) { // Checks if there are students registered
            System.out.println("No students registered yet.");
            return;
        }
        Student[] sortedStudents = Arrays.copyOf(students, studentCount); // Create a copy of the students array with the current student count
        Arrays.sort(sortedStudents, Comparator.comparing(Student::getName)); // Sort the sortedStudents array based on the student's name
        for (Student student : sortedStudents) { // Iterate through each student in the sortedStudents array
            System.out.println(student);
        }
    }

    public static void totalStudentDetails(Scanner input) {
        while (true) {
            System.out.println("a. Update Student Name");
            System.out.println("b. Enter Module marks");
            System.out.println("c. Summary");
            System.out.println("d. Report");
            System.out.println("x. Back to main menu");
            System.out.print("Enter your choice: ");
            String choice = input.nextLine().toLowerCase(); // Converts input into lower case

            switch (choice) {
                case "a":
                    updateStudentName(input);
                    break;
                case "b":
                    addModuleMarks(input);
                    break;
                case "c":
                    createSummary();
                    break;
                case "d":
                    createReport();
                    break;
                case "x":
                    return; // Returns to the main menu
                default:
                    System.out.println("Invalid input. Please try again!");
            }
        }
    }

    public static void updateStudentName(Scanner input) { // Method to update Student name
        String id;
        while (true) {
            System.out.print("Enter student ID: "); // Input new student details
            id = input.nextLine().trim();

            if (id.length() == 8) { // Check if the ID has 8 characters
                break;
            } else {
                System.out.println("Invalid! Student ID must contain 8 characters");
            }
        }

        for (int i = 0; i < studentCount; i++) { // Iterate through the students array
            if (students[i].getId().equals(id)) { // Finds the entered Student id in the students array
                System.out.print("Enter new student name: ");
                String newName = input.nextLine();
                students[i].setName(newName);
                System.out.println("Student name updated sucessfully!"); // Message of completion
                return;
            }
        }
        System.out.println("Invalid Student ID");
    }

    public static void addModuleMarks(Scanner input) { // Method to input module marks
        String id;
        while (true) {
            System.out.print("Enter student ID: "); // Input new student details
            id = input.nextLine().trim();

            if (id.length() == 8) { // Check if the ID has 8 characters
                break;
            } else {
                System.out.println("Invalid! Student ID must contain 8 characters");
            }
        }

        for (int i = 0; i < studentCount; i++) { // Iterate through the students array
            if (students[i].getId().equals(id)) { // Finds the entered Student id in the students array
                int mark1 = validateMark(input, "Enter marks for Module 1 (0-100): ");
                int mark2 = validateMark(input, "Enter marks for Module 2 (0-100): ");
                int mark3 = validateMark(input, "Enter marks for Module 3 (0-100): ");

                students[i].setModules(0, mark1);
                students[i].setModules(1, mark2);
                students[i].setModules(2, mark3);
                System.out.println("Marks added Successfully!"); // Message if completion
                return;
            }
        }
        System.out.println("Invalid Student ID");
    }

    private static int validateMark(Scanner input, String prompt){
        int mark;
        while (true) {
            System.out.print(prompt);
            mark = input.nextInt();
            if (mark >= 0 && mark <= 100) {
                break;
            } else {
                System.out.println("Invalid Mark. Please enter a mark between 0 and 100");
            }
        }
        return mark;
    }

    public static void createSummary() { // Method to create summary
        System.out.println("Total student registrations: " + studentCount);
        int count = 0;
        for (int i = 0; i < studentCount; i++) { // Iterate through the students array
            if (students[i].getModules(0) > 40 && students[i].getModules(1) > 40 && students[i].getModules(2) > 40) {
                count++;
            }
        }
        System.out.println("Total number of students who scored more than 40 for all Modules = " + count);
    }

    public static void createReport() { // Method to create a report
        if (studentCount == 0) {
            System.out.println("No students registered yet.");
            return;
        }

        Student[] sortedStudents = Arrays.copyOf(students, studentCount); // Create a copy of the students array with the current student count
        bubbleSortByAverage(sortedStudents);

        System.out.println("Complete report of student details: ");
        for (Student student : sortedStudents) {
            int totalMarks = student.getModules(0) + student.getModules(1) + student.getModules(2);
            double average = student.calculateAverage();
            String grade = student.calculateGrade();
            System.out.println("Student ID: " + student.getId());
            System.out.println("Name: " + student.getName());
            System.out.println("Module Marks: " + student.getModules(0) + " , " + student.getModules(1) + " , " + student.getModules(2));
            System.out.println("Total Marks: " + totalMarks);
            System.out.println("Average: " + average);
            System.out.println("Grade: " + grade);
            System.out.println(" ");
        }
    }

    public static void bubbleSortByAverage(Student[] students){ // Method to bubble sort
        int n = students.length;
        for (int i = 0; i < n - 1; i++) { // Loop to control the number of passes
            for (int j = 0; j < n - i - 1; j++) { // Loop to compare similar elements
                if (students[j].calculateAverage() < students[j + 1].calculateAverage()) { // Compare the average marks of students with each others
                    Student temp = students[j]; // Swap the students in they are not according to order
                    students[j] = students[j + 1];
                    students[j + 1] = temp;
                }
            }
        }
    }
}
