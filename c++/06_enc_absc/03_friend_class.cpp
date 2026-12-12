#include<iostream>
using namespace std;

class Divy{
	private:
		int money = 10;
	public:
		friend class roshan;
};


class roshan: public Divy{
	public:
		void data(Divy D){
			cout<<"roshan your money :"<<D.money;
		}
};

int main()
{
	Divy ob;
	roshan user;
	user.data(ob);


	
	return 0;
}
