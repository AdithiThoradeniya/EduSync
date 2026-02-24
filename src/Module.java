public class Module {
    private int mark;
    private String grade;

    public Module(int mark) {
        this.mark = mark; // Assigns the provided mark to the instance variable
    }

    public int getMark() {  // Getter method to retrieve the module mark
        return mark;
    }

    public void setMark(int mark) { // Setter method to set the module mark
        this.mark = mark;
    }

    @Override // toString method to represent the module object as a string
    public String toString() {
        return String.valueOf(mark);
    }
}
