import java.io.Serializable;

public class Student implements Serializable {
    private static final long serialVersionUID = 1L;

    private String id;
    private String name;
    private Module[] modules = new Module[3]; // Array to store module marks

    public Student(String id, String name) {
        this.id = id;
        this.name = name;
        for (int i = 0; i < 3; i++) {
            modules[i] = new Module(0);
        }
    }

    public String getId(){  // Getter method for student ID
        return id;
    }

    public String getName(){ // Getter method for student name
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public void setModules(int index, int mark) { // Setter method to set module mark at specified index
        if (index >= 0 && index < 3) {
            modules[index].setMark(mark); // Sets the mark for the module at specified index
        }
    }

    public int getModules(int index) { // Getter method to retrieve module mark at specified index
        if (index >= 0 && index < 3) {
            return modules[index].getMark();
        }
        return -1; // Return -1 if index is out of range
    }

    public double calculateAverage() { // Calculates average module mark per student
        int total = 0;
        for (Module module : modules) {
            total += module.getMark();
        }
        return total / 3.0;
    }

    public String calculateGrade() { // Determines the grade based on the average module mark
        double average = calculateAverage();
        if (average >= 80) {
            return "Distinction";
        } else if (average >= 70) {
            return "Merit";
        } else if (average >= 40) {
            return "Pass";
        } else {
            return "Fail";
        }
    }

    @Override // Returns a string representation of the student object
    public String toString() {
        return id + " : " + name + " : [" + modules[0] + ", " + modules[1] + ", " + modules[2] + "]";
    }
}
