#include<iostream>
using namespace std;
 
 
 
 class Load{
 	
 	public:
 		void display(int x){
 			cout<<"X : "<<x;
		 }
		 
		 void display(int a, int b){
		 	cout<<"\nsum :"<<a+b;
		 }
 };
 
 
 int main()
 
 { 
 
   Load user;
   user.display(50,40);
   user.display(50);
 
    return 0;
 }
