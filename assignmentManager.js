class Assignment{
    constructor(assignmentName){
        this.assignmentName = assignmentName;
        this.status = "released";
        this._grade = null;
    }

    setGrade(grade){
        this._grade = grade;

        //setting status based on grade
        if(grade >= 50){this.status = "pass";}
        else{this.status = "fail";}
    }

    getGrade(){
        return this._grade;
    }
}

class Student {
    constructor(fullName, email, observer){
        this.fullName = fullName;
        this.email = email;
        this.assignmentStatuses = [];
        this.overallGrade = 0;
        this.observer = observer;
    }

    setFullName(name){
       this.fullName = name;
    }

    setEmail(email){
        this.email = email;
    }

    getAssignmentStatus(aName){
        const a = this.assignmentStatuses.find(a => a.assignmentName === aName); //find the assignment in the array

        //set the status of the assignment if it exists
        if(a && a._grade != null){
            if(a._grade >= 50){
                a.status = "pass";
            } else {a.status = "fail";}
            return a.status;
        } else {
            return "Hasn't been assigned";
        }
    }

    updateAssignmentStatus(aName,grade){
        const assignment = this.assignmentStatuses.find(a => a.assignmentName === aName); //find the assignment in array

        if(!assignment){ //if assignment doesn't exist create one and add to the array
            const newA = new Assignment(aName);
            this.assignmentStatuses.push(newA);
            this.observer.notify(this.fullName,aName,newA.status);
        } else if (grade != undefined) { //set the grade
            assignment.setGrade(grade);
            this.observer.notify(this.fullName,aName,assignment.Status);
        }
    }

    startWorking(aName){
        const assignment = this.assignmentStatuses.find(a => a.assignmentName === aName); //find assignment in array
        if(assignment){ //set the status if the assignment exists 
            assignment.status = "working";
            this.observer.notify(this.fullName, aName, "working");
        }

        //wait 500 ms then submit assignment
        setTimeout(() => {
            if(assignment.status !== "submitted" && assignment.status !== "pass" && assignment.status !== "fail"){ //assignment is only submitted if it hasnt already been submitted or graded
                this.submitAssignment(assignment);
            }
        }, 500);
    }

    submitAssignment(assignment){
        assignment.status = "submitted"; //set status
        this.observer.notify(this.fullName,assignment.assignmentName, "submitted");

        //wait 500ms then assign a random grade between 0-100
        setTimeout(() => {
            assignment.setGrade(Math.random * 101);
            this.observer.notify(this.fullName,assignment.assignmentName,assignment.status);
        },500);
    }

    getGrade(){
        //find avg grade = sumGrades/numAssignments
        const numAssignments = this.assignmentStatuses.filter(a => a._grade !== null);
        const sumGrades = this.assignmentStatuses.reduce((sum,current => sum + current.getGrade()),0);

        return sumGrades/numAssignments.length;
    }
}

class Observer{
    constructor(){
        this.observers = [];
    }

    addObserver(observer){
        this.observers.push(observer); //add observer to array
    }

    removeObserver(observer){
        this.observers = this.observers.filter(obs => obs !== observer); //keep all observers except the one passed as an argument
    }

    notify(studentName,assignmentName,status){
         this.observers.forEach(obs => {
            obs(studentName, assignmentName, status);
        });

        //printin messages to the console...
        let message = "";
        switch(status){
            case "released":
                message = `${studentName}, ${assignmentName} has been released.`;
                break;
            case "working":
                message = `${studentName}, is working on ${assignmentName}.`;
                break;
            case "submitted":
                message = `${studentName}, has submitted ${assignmentName}.`;
                break;
            case "pass":
                message = `${studentName}, has passed ${assignmentName}.`;
                break;
            case "fail":
                message = `${studentName}, has failed ${assignmentName}.`;
                break;
            case "final reminder":
                message = `Final Reminder: ${studentName}, ${assignmentName} needs to be submitted immediately!`;
                break;
            default:
                message = "";               
        }
        console.log(`Observer → ${message}`);
    }
}

const classList = [];
classList.addStudent = function(student){
    this.push(student);
    console.log(`${student.fullName} has been added to the class list.`)
}

classList.removeStudent = function(student){
    const index = this.indexOf(student); //find the index the student is located at 
    if(index !== -1){  //if student exists, remove
        this.splice(index,1);
        console.log(`${student.fullName} has been removed from the class list.`);
    }
}

classList.findStudentByName = function(fullName){
    for(let student of this){ //search classlist for the student
        if(student.fullName === fullName){
            return student
        }
    }
    return null;
}

classList.findOutstandingAssignments = function(aName = null){
    const sNotSubmitted = [];
    for(let student of this){
        let listA = student.assignmentStatuses;
        let foundOutstanding = false;
        if(aName){
            for(let a of listA){ //checks for specific unsubmitted assignment
                if(a.assignmentName === aName && (a.status === "released" || a.status === "working")){
                    sNotSubmitted.push(student.fullName);
                    foundOutstanding = true;
                    break;
                }
            }
        } else { //checks for any unsubmitted assignments
            for(let a of listA){
                if(a.status === "released" || a.status === "working"){
                    sNotSubmitted.push(student.fullName);
                    foundOutstanding = true;
                    break;
                }
            }
        }
    }

    return sNotSubmitted;
}

classList.releaseAssignmentsParallel = async function(assignmentNames){
    const promises = [];
    for(let s of this){
        for(let aName of assignmentNames){ //creates a promise for each assignment relesase
            promises.push(new Promise(resolve => {
                setTimeout(() =>{
                    s.updateAssignmentStatus(aName);
                    resolve();
                },0);
            }));
        }
    }
    return Promise.all(promises);
}

classList.sendReminder = function(aName){
    for(let s of this){
        const assignment = s.assignmentStatuses.find(a => a.assignmentName === aName);
        if(assignment && (assignment.status === "released" || assignment.status === "working")){
            assignment.status = "final reminder";
            s.observer.notify(s.fullName,aName,"final reminder");
            s.submitAssignment(assignment);
        }
    }
}


//SAMPLE CODE FOR TESTING PURPOSES
const observer = new Observer();

const s1 = new Student("Alice Smith", "alice@example.com", observer);
const s2 = new Student("Bob Jones", "bob@example.com", observer);

classList.addStudent(s1);
classList.addStudent(s2);

//an example of calling startWorking and sending reminders
//timing could vary in other tests!
classList.releaseAssignmentsParallel(["A1", "A2"]).then(() => {
  s1.startWorking("A1");
  s2.startWorking("A2");

  setTimeout(() => classList.sendReminder("A1"), 200);
});

